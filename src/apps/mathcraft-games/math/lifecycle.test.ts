import { describe, expect, it, vi } from 'vitest';
import type { MathEvent } from './lifecycle';
import {
  createSeededRandom,
  type ColumnWorkSnapshot,
  type GeneratedProblem,
  type LongDivisionWorkSnapshot,
  type RenderSnapshot,
} from './common';
import { divisionEngine } from './division';
import { createProblemLifecycle, presentProblem } from './lifecycle';
import { multiplicationEngine } from './multiplication';

// 23 × 34: digit-by-digit model (4 mult steps + 3 add steps = 7 total).
const makeMultiplicationProblem = (): GeneratedProblem => multiplicationEngine.createProblem(23, 34);

// 4 × 6: single-step multiplication.
const makeSingleDigitMultiplicationProblem = (): GeneratedProblem => multiplicationEngine.createProblem(4, 6);

describe('math problem lifecycle', () => {
  it('marks a problem attempted on presentation and advances correctly through valid submissions', () => {
    const lifecycle = createProblemLifecycle(makeMultiplicationProblem());

    expect(lifecycle.state.attempted).toBe(true);
    expect(lifecycle.state.snapshot.stepIndex).toBe(0);
    const initialSnapshot = lifecycle.state.snapshot;
    // 4 multiplication steps × 2 + 3 addition steps × 1 = 11.
    expect(lifecycle.state.correctHitBudget).toBe(11);

    // Step 0: 3×4=12 (multiplication, value 2)
    const first = lifecycle.submitAnswer(12);
    expect(first.status).toBe('accepted');
    expect(first.event).toMatchObject({ type: 'hit', outcome: 'correct', value: 2 });
    expect(lifecycle.state.snapshot.stepIndex).toBe(1);
    expect(lifecycle.state.snapshot).not.toBe(initialSnapshot);
    // Column-family case: narrow the render-snapshot union to the column member.
    expect((lifecycle.state.snapshot as ColumnWorkSnapshot).problemMatrix.flat().some((cell) => cell.kind === 'value' && cell.value === 2)).toBe(true);

    // Step 1: 2×4+1=9 (multiplication, value 2)
    const second = lifecycle.submitAnswer(9);
    expect(second.status).toBe('accepted');
    expect(second.event).toMatchObject({ type: 'hit', outcome: 'correct', value: 2 });
    expect(lifecycle.state.snapshot.stepIndex).toBe(2);

    // Step 6 (final): 6+1=7 (addition, value 1) → solved
    lifecycle.submitAnswer(9); // step 2
    lifecycle.submitAnswer(6); // step 3
    lifecycle.submitAnswer(2); // step 4
    lifecycle.submitAnswer(18); // step 5
    const final = lifecycle.submitAnswer(7); // step 6
    expect(final.status).toBe('solved');
    expect(final.event).toMatchObject({ type: 'solved', totalSteps: 7 });
    expect(lifecycle.state.snapshot.stepIndex).toBeNull();
  });

  it('delivers every event exactly once, in order, through events$', () => {
    const lifecycle = createProblemLifecycle(makeSingleDigitMultiplicationProblem());
    const received: MathEvent[] = [];
    const subscription = lifecycle.events$.subscribe((event) => {
      received.push(event);
    });

    // Invalid submissions emit nothing.
    lifecycle.submitAnswer('abc');
    expect(received).toHaveLength(0);

    // Solving emits the final correct hit followed by solved, synchronously.
    const result = lifecycle.submitAnswer(24);
    expect(result.status).toBe('solved');
    expect(received).toEqual([
      expect.objectContaining({ type: 'hit', outcome: 'correct', value: 2 }),
      expect.objectContaining({ type: 'solved', totalSteps: 1 }),
    ]);

    // Submissions after completion are ignored and emit nothing more.
    lifecycle.submitAnswer(24);
    expect(received).toHaveLength(2);

    subscription.unsubscribe();
    expect(lifecycle.state.events).toHaveLength(2);
  });

  it('delivers wrong-hit events through events$ without touching the step cursor', () => {
    const lifecycle = createProblemLifecycle(makeMultiplicationProblem());
    const listener = vi.fn();
    const subscription = lifecycle.events$.subscribe(listener);

    const wrong = lifecycle.submitAnswer('91');
    expect(wrong.status).toBe('wrong');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0]).toMatchObject({ type: 'hit', outcome: 'wrong', value: 1 });

    subscription.unsubscribe();
    const accepted = lifecycle.submitAnswer(12);
    expect(accepted.status).toBe('accepted');
    // No delivery after unsubscribe.
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('preserves the current step and accepted work after a wrong answer', () => {
    const lifecycle = presentProblem(makeMultiplicationProblem());

    const originalSnapshot = lifecycle.state.snapshot;
    const wrong = lifecycle.submitAnswer('91');
    expect(wrong.status).toBe('wrong');
    expect(wrong.event).toMatchObject({ type: 'hit', outcome: 'wrong', value: 1 });
    expect(lifecycle.state.snapshot).toBe(originalSnapshot);

    const correct = lifecycle.submitAnswer(12);
    expect(correct.status).toBe('accepted');
    expect(correct.event).toMatchObject({ type: 'hit', outcome: 'correct', value: 2 });
    expect(lifecycle.state.snapshot.stepIndex).toBe(1);
  });

  it('drops invalid submissions without marking them as wrong attempts', () => {
    const lifecycle = createProblemLifecycle(makeSingleDigitMultiplicationProblem());

    const invalid = lifecycle.submitAnswer('abc');
    expect(invalid.status).toBe('invalid');
    expect(invalid.event).toBeNull();
    expect(lifecycle.state.snapshot.stepIndex).toBe(0);
    expect(lifecycle.state.events).toEqual([]);

    const correct = lifecycle.submitAnswer(24);
    expect(correct.status).toBe('solved');
    expect(correct.event).toMatchObject({ type: 'solved', totalSteps: 1 });
    expect(lifecycle.state.events).toEqual([
      expect.objectContaining({ type: 'hit', outcome: 'correct', value: 2 }),
      expect.objectContaining({ type: 'solved', totalSteps: 1 }),
    ]);
  });

  it('emits a single solved event and rejects duplicate submissions after completion', () => {
    const lifecycle = createProblemLifecycle(makeMultiplicationProblem());

    // Solve all 7 steps.
    const results = [12, 9, 9, 6, 2, 18, 7];
    for (const r of results) {
      lifecycle.submitAnswer(r);
    }
    expect(lifecycle.state.snapshot.stepIndex).toBeNull();
    expect(lifecycle.state.events.filter((event) => event.type === 'solved')).toHaveLength(1);

    const repeated = lifecycle.submitAnswer(7);
    expect(repeated.status).toBe('ignored');
    expect(repeated.event).toBeNull();
    expect(lifecycle.state.events.filter((event) => event.type === 'solved')).toHaveLength(1);
  });

  it('uses the ready-made value matrix for correct and wrong hit events', () => {
    const problem = makeSingleDigitMultiplicationProblem();
    const lifecycle = createProblemLifecycle(problem);

    const correct = lifecycle.submitAnswer(24);
    expect(correct.event).toMatchObject({ type: 'solved', totalSteps: 1 });
    expect(lifecycle.state.events).toEqual([
      expect.objectContaining({ type: 'hit', outcome: 'correct', value: 2 }),
      expect.objectContaining({ type: 'solved', totalSteps: 1 }),
    ]);

    const second = createProblemLifecycle(problem);
    const wrong = second.submitAnswer(23);
    expect(wrong.event).toMatchObject({ type: 'hit', outcome: 'wrong', value: 1 });
  });
});

describe('math problem lifecycle: revision counter', () => {
  it('starts at zero and is not bumped by invalid or ignored submissions', () => {
    const lifecycle = createProblemLifecycle(makeSingleDigitMultiplicationProblem());
    expect(lifecycle.state.revision).toBe(0);

    lifecycle.submitAnswer('abc'); // invalid
    lifecycle.submitAnswer(''); // invalid
    expect(lifecycle.state.revision).toBe(0);

    // Solve the single-step problem, then submit again after completion (ignored).
    lifecycle.submitAnswer(24);
    const solvedRevision = lifecycle.state.revision;
    expect(solvedRevision).toBeGreaterThan(0);
    lifecycle.submitAnswer(24); // ignored: already solved
    expect(lifecycle.state.revision).toBe(solvedRevision);
  });

  it('bumps once per submission that emits an event', () => {
    const lifecycle = createProblemLifecycle(makeMultiplicationProblem());
    expect(lifecycle.state.revision).toBe(0);

    const wrong = lifecycle.submitAnswer('91'); // wrong hit
    expect(wrong.status).toBe('wrong');
    expect(lifecycle.state.revision).toBe(1);

    const accepted = lifecycle.submitAnswer(12); // accepted step
    expect(accepted.status).toBe('accepted');
    expect(lifecycle.state.revision).toBe(2);

    for (const answer of [9, 9, 6, 2, 18]) {
      lifecycle.submitAnswer(answer);
    }
    expect(lifecycle.state.revision).toBe(7);

    const final = lifecycle.submitAnswer(7); // solved
    expect(final.status).toBe('solved');
    expect(lifecycle.state.revision).toBe(8);
  });
});

describe('math problem lifecycle: deterministic problem ID (MO-07)', () => {
  it('derives the problem ID from the injected random source', () => {
    const problem = makeSingleDigitMultiplicationProblem();
    const first = createProblemLifecycle(problem, { random: createSeededRandom(42) });
    const second = createProblemLifecycle(problem, { random: createSeededRandom(42) });
    const other = createProblemLifecycle(problem, { random: createSeededRandom(7) });

    // Emit one hit on each to compare the problemId carried by events.
    const wrongFirst = first.submitAnswer(999);
    const wrongSecond = second.submitAnswer(999);
    const wrongOther = other.submitAnswer(999);
    expect(wrongFirst.event?.type).toBe('hit');
    if (wrongFirst.event?.type === 'hit' && wrongSecond.event?.type === 'hit' && wrongOther.event?.type === 'hit') {
      expect(wrongFirst.event.problemId).toBe(wrongSecond.event.problemId);
      expect(wrongFirst.event.problemId).not.toBe(wrongOther.event.problemId);
      expect(wrongFirst.event.problemId).toMatch(/^problem-[a-z0-9]{8}$/);
    }
  });

  it('produces unique IDs across many lifecycles from one source', () => {
    const problem = makeSingleDigitMultiplicationProblem();
    const random = createSeededRandom(123);
    const ids = new Set<string>();
    for (let i = 0; i < 50; i += 1) {
      const lifecycle = createProblemLifecycle(problem, { random });
      const wrong = lifecycle.submitAnswer(999);
      if (wrong.event?.type === 'hit') {
        ids.add(wrong.event.problemId);
      }
    }
    expect(ids.size).toBe(50);
  });
});

describe('math problem lifecycle: solved flag (MO-10)', () => {
  it('is false until the final correct step, then true', () => {
    const lifecycle = createProblemLifecycle(makeMultiplicationProblem());
    expect(lifecycle.state.solved).toBe(false);

    // Advance through all but the final step.
    for (const answer of [12, 9, 9, 6, 2, 18]) {
      lifecycle.submitAnswer(answer);
    }
    expect(lifecycle.state.solved).toBe(false);

    const final = lifecycle.submitAnswer(7);
    expect(final.status).toBe('solved');
    expect(lifecycle.state.solved).toBe(true);
  });

  it('stays false for wrong or invalid submissions', () => {
    const lifecycle = createProblemLifecycle(makeSingleDigitMultiplicationProblem());
    lifecycle.submitAnswer('abc');
    lifecycle.submitAnswer(23); // wrong
    expect(lifecycle.state.solved).toBe(false);
  });
});

describe('math problem lifecycle: long-division family plug-in (LD-08)', () => {
  /** Long-div family tests: narrow the render-snapshot union to the member. */
  function longDivOf(snapshot: RenderSnapshot): LongDivisionWorkSnapshot {
    if (snapshot.layout !== 'longDiv') {
      throw new Error(`expected a longDiv snapshot, got ${snapshot.layout}`);
    }
    return snapshot;
  }

  it('drives a division problem end-to-end through the existing cursor/submit contract with zero lifecycle changes', () => {
    // 458 ÷ 3 = 152 R2 — the locked LD-03 reference problem.
    const problem = divisionEngine.createProblem(458, 3);
    const lifecycle = createProblemLifecycle(problem);

    // 4n − 1 steps (P2); 1 damage per step (LD-10) — the budget equals the step count.
    expect(lifecycle.state.totalSteps).toBe(11);
    expect(lifecycle.state.correctHitBudget).toBe(11);

    // Initial snapshot: longDiv layout, first step active, no decoration mid-work.
    const initial = longDivOf(lifecycle.state.snapshot);
    expect(initial.stepIndex).toBe(0);
    expect(initial.stepOperation).toBe('division');
    expect(initial.expected).toBe(1);
    expect(initial.remainderDecoration).toBeNull();

    // Wrong entry retries without advancing; wrong hits deal 1 (LD-10).
    const wrong = lifecycle.submitAnswer(2);
    expect(wrong.status).toBe('wrong');
    expect(wrong.event).toMatchObject({ type: 'hit', outcome: 'wrong', value: 1 });
    expect(lifecycle.state.snapshot.stepIndex).toBe(0);

    // The correct sequence solves it: quotient digits, products, differences,
    // bring-downs — the remainder is the final entered difference.
    const sequence = problem.model.steps.map((step) => step.expected);
    expect(sequence).toEqual([1, 3, 1, 5, 5, 15, 0, 8, 2, 6, 2]);
    for (let i = 0; i < sequence.length - 1; i += 1) {
      const result = lifecycle.submitAnswer(sequence[i]);
      expect(result.status).toBe('accepted');
      expect(result.event).toMatchObject({ type: 'hit', outcome: 'correct', value: 1 });
    }
    const final = lifecycle.submitAnswer(sequence[sequence.length - 1]);
    expect(final.status).toBe('solved');
    // The solved event's totalSteps equals 4n − 1 (P2).
    expect(final.event).toMatchObject({ type: 'solved', totalSteps: 11 });

    // The final snapshot carries the decoration fact (remainder 2 > 0, D12).
    const terminal = longDivOf(lifecycle.state.snapshot);
    expect(terminal.stepIndex).toBeNull();
    expect(terminal.remainderDecoration).toEqual({ value: 2, placement: 'quotient-row' });
  });

  it('suppresses the remainder decoration on an exact division through the lifecycle', () => {
    // 402 ÷ 3 = 134 exactly — no decoration ever renders (never R0, D12).
    const problem = divisionEngine.createProblem(402, 3);
    const lifecycle = createProblemLifecycle(problem);
    for (const step of problem.model.steps) {
      lifecycle.submitAnswer(step.expected);
    }
    expect(lifecycle.state.solved).toBe(true);
    const terminal = longDivOf(lifecycle.state.snapshot);
    expect(terminal.remainderDecoration).toBeNull();
  });
});
