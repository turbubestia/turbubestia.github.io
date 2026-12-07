// Golden-matrix regression net (Phase 0 of the math-operation refactor).
//
// Locks the EXACT render-snapshot output and generation sequences of the
// pre-refactor engines as an executable contract (MOR-04 tripwire for MOR-05):
// any single-cell drift in Phases 0–2 fails here by design.
//
// Acquisition seams: `acquireColumnSnapshots` / `acquireLongDivisionSnapshots`
// below are the ONLY places this suite reads snapshots. They obtain lazily
// produced projections of the step model, routed by layout kind; the layout
// routing tag is acquisition metadata, not captured content, so it is stripped
// here and its presence is asserted separately — the frozen literal values
// stay immutable across phases. The long-division captures are an additive
// extension in fresh parallel lists (LD-09): the frozen +/−/× cases and their
// guards are untouched.
//
// Capture provenance and re-capture rules live in goldenMatrices.data.ts.

import { describe, expect, it } from 'vitest';
import type { GeneratedProblem, ProblemConfig, RandomSource } from './common';
import { createSeededRandom, digitRange } from './common';
import { projectSnapshot, validateSnapshot } from './columnProjection';
import { generateProblem, verifyProblem } from './index';
import {
  GOLDEN_FIXED_CASES,
  GOLDEN_LONG_DIVISION_FIXED_CASES,
  GOLDEN_LONG_DIVISION_SYNCED_CASES,
  GOLDEN_SYNCED_CASES,
  type GoldenLongDivisionSnapshotBody,
  type GoldenSnapshotBody,
} from './goldenMatrices.data';

/**
 * ACQUISITION SEAM — column path: the single point where column snapshots
 * enter this suite. Projects every cursor position through the family
 * projection and strips the layout routing tag, keeping the compared content
 * byte-identical to the Phase 0 captures.
 */
function acquireColumnSnapshots(problem: GeneratedProblem): readonly GoldenSnapshotBody[] {
  return Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) => {
    const snapshot = projectSnapshot(problem, cursor);
    if (snapshot.layout !== 'column') {
      throw new Error('column acquisition received a non-column snapshot');
    }
    return {
      stepIndex: snapshot.stepIndex,
      problemOperation: snapshot.problemOperation,
      stepOperation: snapshot.stepOperation,
      operandCount: snapshot.operandCount,
      expected: snapshot.expected,
      rowTypes: snapshot.rowTypes,
      problemMatrix: snapshot.problemMatrix,
      operatorLines: snapshot.operatorLines,
    };
  });
}

/**
 * ACQUISITION SEAM — long-division path: mirrors the column path with the
 * family member's own body type (same tag-stripping discipline).
 */
function acquireLongDivisionSnapshots(problem: GeneratedProblem): readonly GoldenLongDivisionSnapshotBody[] {
  return Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) => {
    const snapshot = projectSnapshot(problem, cursor);
    if (snapshot.layout !== 'longDiv') {
      throw new Error('long-division acquisition received a non-longDiv snapshot');
    }
    return {
      stepIndex: snapshot.stepIndex,
      problemOperation: snapshot.problemOperation,
      stepOperation: snapshot.stepOperation,
      expected: snapshot.expected,
      divisorRail: snapshot.divisorRail,
      quotientRow: snapshot.quotientRow,
      dividendRow: snapshot.dividendRow,
      workRows: snapshot.workRows,
      operatorLines: snapshot.operatorLines,
      remainderDecoration: snapshot.remainderDecoration,
    };
  });
}

/**
 * Random source whose successive draws reproduce an exact operand sequence
 * through randomIntInclusive: r = (target - min + 0.5) / span floors back to
 * the requested target. Mirrors each generator's documented draw order: left
 * then right; subtraction's right bound is clamped by the drawn left;
 * division draws dividend then divisor with the divisor range unclamped (the
 * generic path — no special case needed).
 */
function operandRandom(pairs: readonly (readonly [number, number])[], config: ProblemConfig): RandomSource {
  const leftRange = digitRange(config.leftDigits);
  const rightRange = digitRange(config.rightDigits);
  const midR = (target: number, min: number, max: number): number => (target - min + 0.5) / (max - min + 1);
  const values: number[] = [];
  for (const [leftTarget, rightTarget] of pairs) {
    values.push(midR(leftTarget, leftRange.min, leftRange.max));
    let rightMin = rightRange.min;
    let rightMax = rightRange.max;
    if (config.operation === 'subtraction') {
      rightMax = Math.max(rightMin, Math.min(leftTarget, rightMax));
    }
    values.push(midR(rightTarget, rightMin, rightMax));
  }
  let index = 0;
  return () => values[index++] ?? 0.5;
}

function expectedResultOf(problem: GeneratedProblem): number {
  switch (problem.operation) {
    case 'addition':
      return problem.left + problem.right;
    case 'subtraction':
      return problem.left - problem.right;
    case 'multiplication':
      return problem.left * problem.right;
    case 'division':
      return Math.floor(problem.left / problem.right);
  }
}

describe('golden matrices — fixed structural cases', () => {
  for (const goldenCase of GOLDEN_FIXED_CASES) {
    it(`reproduces the captured snapshots cell-for-cell: ${goldenCase.id}`, () => {
      const generated = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(generated.ok).toBe(true);
      if (!generated.ok) return;

      const problem = generated.problem;
      expect([problem.left, problem.right]).toEqual([...goldenCase.pair]);
      expect(problem.result).toBe(expectedResultOf(problem));

      // Exact structural equality at EVERY cursor position, terminal included.
      expect(acquireColumnSnapshots(problem)).toEqual(goldenCase.snapshots);
    });

    it(`is deterministic for the same forced operands: ${goldenCase.id}`, () => {
      const first = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      const second = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(second).toEqual(first);
    });
  }
});

describe('golden matrices — seeded generation sequences', () => {
  for (const goldenCase of GOLDEN_SYNCED_CASES) {
    it(`reproduces the captured operand sequence under its seed: ${goldenCase.id}`, () => {
      const random = createSeededRandom(goldenCase.seed);
      const triples: { left: number; right: number; result: number }[] = [];
      for (let draw = 0; draw < goldenCase.draws.length; draw += 1) {
        const generated = generateProblem(goldenCase.config, { random });
        expect(generated.ok).toBe(true);
        if (!generated.ok) return;
        expect(generated.problem.result).toBe(expectedResultOf(generated.problem));
        triples.push({
          left: generated.problem.left,
          right: generated.problem.right,
          result: generated.problem.result,
        });
      }
      expect(triples).toEqual(goldenCase.draws);
    });

    it(`replays identically from a fresh seeded source: ${goldenCase.id}`, () => {
      const replay = (seed: number): { left: number; right: number; result: number }[] => {
        const random = createSeededRandom(seed);
        const triples: { left: number; right: number; result: number }[] = [];
        for (let draw = 0; draw < goldenCase.draws.length; draw += 1) {
          const generated = generateProblem(goldenCase.config, { random });
          if (!generated.ok) return triples;
          triples.push({
            left: generated.problem.left,
            right: generated.problem.right,
            result: generated.problem.result,
          });
        }
        return triples;
      };
      expect(replay(goldenCase.seed)).toEqual(replay(goldenCase.seed));
    });
  }
});

// ─── Long-division captures (additive extension, LD-09) ──────────────────────

describe('golden matrices — long-division fixed structural cases', () => {
  for (const goldenCase of GOLDEN_LONG_DIVISION_FIXED_CASES) {
    it(`reproduces the captured snapshots cell-for-cell: ${goldenCase.id}`, () => {
      const generated = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(generated.ok).toBe(true);
      if (!generated.ok) return;

      const problem = generated.problem;
      expect([problem.left, problem.right]).toEqual([...goldenCase.pair]);
      expect(problem.result).toBe(expectedResultOf(problem));

      // Exact structural equality at EVERY cursor position, terminal included.
      expect(acquireLongDivisionSnapshots(problem)).toEqual(goldenCase.snapshots);
    });

    it(`is deterministic for the same forced operands: ${goldenCase.id}`, () => {
      const first = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      const second = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(second).toEqual(first);
    });

    it(`verifies the problem and validates geometry at every cursor: ${goldenCase.id}`, () => {
      const generated = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(generated.ok).toBe(true);
      if (!generated.ok) return;

      const problem = generated.problem;
      // Engine formula + family-routed geometry at every cursor — the same
      // two-layer verification verifyProblem runs, asserted per cursor.
      expect(verifyProblem(problem)).toBe(true);
      for (let cursor = 0; cursor <= problem.model.steps.length; cursor += 1) {
        expect(validateSnapshot(problem, projectSnapshot(problem, cursor), cursor)).toBeNull();
      }
    });
  }
});

describe('golden matrices — long-division seeded generation sequences', () => {
  for (const goldenCase of GOLDEN_LONG_DIVISION_SYNCED_CASES) {
    it(`reproduces the captured operand sequence under its seed: ${goldenCase.id}`, () => {
      const random = createSeededRandom(goldenCase.seed);
      const triples: { left: number; right: number; result: number }[] = [];
      for (let draw = 0; draw < goldenCase.draws.length; draw += 1) {
        const generated = generateProblem(goldenCase.config, { random });
        expect(generated.ok).toBe(true);
        if (!generated.ok) return;
        expect(generated.problem.result).toBe(expectedResultOf(generated.problem));
        triples.push({
          left: generated.problem.left,
          right: generated.problem.right,
          result: generated.problem.result,
        });
      }
      expect(triples).toEqual(goldenCase.draws);
    });

    it(`replays identically from a fresh seeded source: ${goldenCase.id}`, () => {
      const replay = (seed: number): { left: number; right: number; result: number }[] => {
        const random = createSeededRandom(seed);
        const triples: { left: number; right: number; result: number }[] = [];
        for (let draw = 0; draw < goldenCase.draws.length; draw += 1) {
          const generated = generateProblem(goldenCase.config, { random });
          if (!generated.ok) return triples;
          triples.push({
            left: generated.problem.left,
            right: generated.problem.right,
            result: generated.problem.result,
          });
        }
        return triples;
      };
      expect(replay(goldenCase.seed)).toEqual(replay(goldenCase.seed));
    });
  }
});

describe('golden matrices — coverage guard', () => {
  it('covers every supported operation in the fixed structural matrix', () => {
    const operations = new Set([
      ...GOLDEN_FIXED_CASES.map((goldenCase) => goldenCase.config.operation),
      ...GOLDEN_LONG_DIVISION_FIXED_CASES.map((goldenCase) => goldenCase.config.operation),
    ]);
    expect([...operations].sort()).toEqual(['addition', 'division', 'multiplication', 'subtraction']);
  });

  it('covers carry/borrow modes allowed, required and forbidden per carry-aware operation', () => {
    for (const operation of ['addition', 'subtraction', 'multiplication'] as const) {
      const modes = new Set(
        GOLDEN_SYNCED_CASES
          .filter((goldenCase) => goldenCase.config.operation === operation)
          .map((goldenCase) => {
            if ('carryMode' in goldenCase.config) return goldenCase.config.carryMode;
            if ('borrowMode' in goldenCase.config) return goldenCase.config.borrowMode;
            return 'allowed';
          }),
      );
      expect([...modes].sort()).toEqual(['allowed', 'forbidden', 'required']);
    }
  });

  it('covers remainder modes allowed, required and forbidden for division (remainder-aware like carry/borrow)', () => {
    const modes = new Set(
      GOLDEN_LONG_DIVISION_SYNCED_CASES
        .filter((goldenCase) => goldenCase.config.operation === 'division')
        .map((goldenCase) => {
          if ('remainderMode' in goldenCase.config) return goldenCase.config.remainderMode ?? 'allowed';
          return 'allowed';
        }),
    );
    expect([...modes].sort()).toEqual(['allowed', 'forbidden', 'required']);
  });
});

describe('golden matrices — projection routing tag', () => {
  it('projects every cursor position of every fixed case with the column layout tag', () => {
    for (const goldenCase of GOLDEN_FIXED_CASES) {
      const generated = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(generated.ok).toBe(true);
      if (!generated.ok) return;
      const problem = generated.problem;
      for (let cursor = 0; cursor <= problem.model.steps.length; cursor += 1) {
        expect(projectSnapshot(problem, cursor).layout).toBe('column');
      }
    }
  });

  it('projects every cursor position of every division fixed case with the longDiv layout tag', () => {
    for (const goldenCase of GOLDEN_LONG_DIVISION_FIXED_CASES) {
      const generated = generateProblem(goldenCase.config, {
        random: operandRandom([goldenCase.pair], goldenCase.config),
      });
      expect(generated.ok).toBe(true);
      if (!generated.ok) return;
      const problem = generated.problem;
      for (let cursor = 0; cursor <= problem.model.steps.length; cursor += 1) {
        expect(projectSnapshot(problem, cursor).layout).toBe('longDiv');
      }
    }
  });
});