// Golden-matrix regression net (Phase 0 of the math-operation refactor).
//
// Locks the EXACT render-snapshot output and generation sequences of the
// pre-refactor engines as an executable contract (MOR-04 tripwire for MOR-05):
// any single-cell drift in Phases 0–2 fails here by design.
//
// Acquisition seam: `acquireSnapshots` below is the ONLY place this suite reads
// snapshots. Phase 0 reads the stored list off generated problems; after
// Phases 1–2 it must switch to lazily produced projections of the step model.
// The asserted values in goldenMatrices.data.ts never change.
//
// Capture provenance and re-capture rules live in goldenMatrices.data.ts.

import { describe, expect, it } from 'vitest';
import type { ArithmeticStepSnapshot, GeneratedProblem, ProblemConfig, RandomSource } from './common';
import { createSeededRandom, digitRange } from './common';
import { generateProblem } from './index';
import { GOLDEN_FIXED_CASES, GOLDEN_SYNCED_CASES } from './goldenMatrices.data';

/**
 * ACQUISITION SEAM — the single point where snapshots enter this suite.
 * Phase 0: stored snapshot list on the generated problem.
 * Phase 1+: lazy projection of the step model at every cursor position.
 */
function acquireSnapshots(problem: GeneratedProblem): readonly ArithmeticStepSnapshot[] {
  return problem.snapshots;
}

/**
 * Random source whose successive draws reproduce an exact operand sequence
 * through randomIntInclusive: r = (target - min + 0.5) / span floors back to
 * the requested target. Mirrors each generator's documented draw order
 * (left then right, subtraction's right bound clamped by the drawn left).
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
      expect(acquireSnapshots(problem)).toEqual(goldenCase.snapshots);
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

describe('golden matrices — coverage guard', () => {
  it('covers every supported operation in the fixed structural matrix', () => {
    const operations = new Set(GOLDEN_FIXED_CASES.map((goldenCase) => goldenCase.config.operation));
    expect([...operations].sort()).toEqual(['addition', 'multiplication', 'subtraction']);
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
});