import { describe, expect, it, vi } from 'vitest';
import type { MathEvent } from './lifecycle';
import { createSeededRandom, type GeneratedProblem } from './common';
import { createProblemLifecycle, presentProblem } from './lifecycle';
import { buildMultiplicationSteps } from './multiplication';
import { buildArithmeticSnapshots } from './snapshots';

// 23 × 34: digit-by-digit model (4 mult steps + 3 add steps = 7 total).
const makeMultiplicationProblem = (): GeneratedProblem => ({
  operation: 'multiplication',
  left: 23,
  right: 34,
  result: 782,
  snapshots: buildArithmeticSnapshots(
    { operation: 'multiplication', left: 23, right: 34, result: 782 },
    buildMultiplicationSteps(23, 34),
  ),
});

// 4 × 6: single-step multiplication.
const makeSingleDigitMultiplicationProblem = (): GeneratedProblem => ({
  operation: 'multiplication',
  left: 4,
  right: 6,
  result: 24,
  snapshots: buildArithmeticSnapshots(
    { operation: 'multiplication', left: 4, right: 6, result: 24 },
    buildMultiplicationSteps(4, 6),
  ),
});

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
    expect(lifecycle.state.snapshot.problemMatrix.flat().some((cell) => cell.kind === 'value' && cell.value === 2)).toBe(true);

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
