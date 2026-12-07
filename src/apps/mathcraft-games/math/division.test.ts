// Division engine isolation tests (Phase 1, model-first): no projection or
// view imports — the long-div family lands in Phase 2. Pins the locked
// 458 ÷ 3 step sequence (LD-03), the 4n − 1 step-count invariant (P2),
// zero-quotient behavior (D11), remainder-mode enforcement (D10), and the
// generation contract (draw order, duplicate rejection, exhaustion).

import { describe, expect, it } from 'vitest';
import type { DivisionConfig, DivisionStep, ProblemConfig, RandomSource } from './common';
import { createSeededRandom, digitRange } from './common';
import { divisionEngine, generateDivision, validateDivisionConfig } from './division';

/** The division engine only builds division-member steps; mechanical union narrowing. */
function divisionStepsOf(left: number, right: number): readonly DivisionStep[] {
  return divisionEngine.buildSteps(left, right) as readonly DivisionStep[];
}

/**
 * Random source cycling an exact operand sequence through randomIntInclusive,
 * mirroring the engine's documented draw order (dividend then divisor, divisor
 * range unclamped). Repeats the sequence so rejection paths can be forced.
 */
function cyclingOperandRandom(pairs: readonly (readonly [number, number])[], config: DivisionConfig): RandomSource {
  const leftRange = digitRange(config.leftDigits);
  const rightRange = digitRange(config.rightDigits);
  const midR = (target: number, min: number, max: number): number => (target - min + 0.5) / (max - min + 1);
  const values: number[] = [];
  for (const [dividend, divisor] of pairs) {
    values.push(midR(dividend, leftRange.min, leftRange.max));
    values.push(midR(divisor, rightRange.min, rightRange.max));
  }
  let index = 0;
  return () => {
    const value = values[index % values.length] ?? 0.5;
    index += 1;
    return value;
  };
}

const THREE_BY_ONE: DivisionConfig = { operation: 'division', leftDigits: 3, rightDigits: 1 };

describe('division engine — config validation', () => {
  it('validates the dividend digit range and locks the divisor to 1 digit (D14)', () => {
    expect(validateDivisionConfig({ operation: 'division', leftDigits: 0, rightDigits: 1 })).toBe('Dividend digit count must be between 1 and 4.');
    expect(validateDivisionConfig({ operation: 'division', leftDigits: 5, rightDigits: 1 })).toBe('Dividend digit count must be between 1 and 4.');
    expect(validateDivisionConfig({ operation: 'division', leftDigits: 2, rightDigits: 0 })).toBe('Divisor digit count must be between 1 and 4.');
    expect(validateDivisionConfig({ operation: 'division', leftDigits: 2, rightDigits: 2 })).toBe('Divisor must be 1 digit at launch.');
    expect(validateDivisionConfig({ operation: 'division', leftDigits: 2, rightDigits: 1 })).toBeNull();
  });

  it('rejects mismatched configs without silent defaults', () => {
    const additionConfig: ProblemConfig = { operation: 'addition', leftDigits: 1, rightDigits: 1 };
    expect(divisionEngine.validateConfig(additionConfig)).toBe('Unsupported operation.');
    expect(divisionEngine.generate(additionConfig)).toMatchObject({ ok: false, reason: 'Unsupported operation.' });
  });

  it('reports validation failures through generate before drawing', () => {
    const result = generateDivision({ operation: 'division', leftDigits: 2, rightDigits: 2 });
    expect(result).toMatchObject({ ok: false, reason: 'Divisor must be 1 digit at launch.' });
  });
});

describe('division engine — step model', () => {
  it('produces the locked 11-step sequence for 458 ÷ 3 with per-cycle facts (LD-03)', () => {
    const steps = divisionStepsOf(458, 3);
    expect(steps).toHaveLength(11);
    expect(steps.map((step) => step.expected)).toEqual([1, 3, 1, 5, 5, 15, 0, 8, 2, 6, 2]);
    // Exact structural pin: cycle index, phase, semantic place anchors, role.
    expect(steps).toEqual([
      { operation: 'division', expected: 1, place: 2, role: { kind: 'long-division' }, cycle: 0, phase: 'quotient' },
      { operation: 'division', expected: 3, place: 2, role: { kind: 'long-division' }, cycle: 0, phase: 'product' },
      { operation: 'division', expected: 1, place: 2, role: { kind: 'long-division' }, cycle: 0, phase: 'difference' },
      { operation: 'division', expected: 5, place: 1, role: { kind: 'long-division' }, cycle: 0, phase: 'bring-down' },
      { operation: 'division', expected: 5, place: 1, role: { kind: 'long-division' }, cycle: 1, phase: 'quotient' },
      { operation: 'division', expected: 15, place: 1, role: { kind: 'long-division' }, cycle: 1, phase: 'product' },
      { operation: 'division', expected: 0, place: 1, role: { kind: 'long-division' }, cycle: 1, phase: 'difference' },
      { operation: 'division', expected: 8, place: 0, role: { kind: 'long-division' }, cycle: 1, phase: 'bring-down' },
      { operation: 'division', expected: 2, place: 0, role: { kind: 'long-division' }, cycle: 2, phase: 'quotient' },
      { operation: 'division', expected: 6, place: 0, role: { kind: 'long-division' }, cycle: 2, phase: 'product' },
      { operation: 'division', expected: 2, place: 0, role: { kind: 'long-division' }, cycle: 2, phase: 'difference' },
    ]);
  });

  it('holds the 4n − 1 step-count invariant across configs (P2)', () => {
    // n-digit dividend → 3n quotient/product/difference steps + (n − 1) bring-downs.
    expect(divisionStepsOf(7, 2)).toHaveLength(3); // n = 1
    expect(divisionStepsOf(48, 4)).toHaveLength(7); // n = 2
    expect(divisionStepsOf(458, 3)).toHaveLength(11); // n = 3
    expect(divisionStepsOf(1234, 7)).toHaveLength(15); // n = 4
  });

  it('allows a leading zero quotient digit (128 ÷ 4 reads 032, D11)', () => {
    const steps = divisionStepsOf(128, 4);
    expect(steps.map((step) => step.expected)).toEqual([0, 0, 1, 2, 3, 12, 0, 8, 2, 8, 0]);
    const quotientDigits = steps.filter((step) => step.phase === 'quotient').map((step) => step.expected);
    expect(quotientDigits).toEqual([0, 3, 2]);
    expect(divisionEngine.createProblem(128, 4).result).toBe(32);
  });

  it('allows a mid-problem zero quotient digit (405 ÷ 4)', () => {
    const steps = divisionStepsOf(405, 4);
    expect(steps.map((step) => step.expected)).toEqual([1, 4, 0, 0, 0, 0, 0, 5, 1, 4, 1]);
    const quotientDigits = steps.filter((step) => step.phase === 'quotient').map((step) => step.expected);
    expect(quotientDigits).toEqual([1, 0, 1]);
    expect(divisionEngine.createProblem(405, 4).result).toBe(101);
  });

  it('brings down zeros inside the dividend (402 ÷ 3)', () => {
    const steps = divisionStepsOf(402, 3);
    expect(steps.map((step) => step.expected)).toEqual([1, 3, 1, 0, 3, 9, 1, 2, 4, 12, 0]);
    // The bring-down at index 3 expects the dividend's zero digit.
    expect(steps[3]).toMatchObject({ phase: 'bring-down', expected: 0 });
    // The final difference is the remainder — 0 here, an exact division.
    expect(steps[steps.length - 1]).toMatchObject({ phase: 'difference', expected: 0 });
  });

  it('enters two-digit products and keeps the remainder as the final step (458 ÷ 3)', () => {
    const steps = divisionStepsOf(458, 3);
    const products = steps.filter((step) => step.phase === 'product').map((step) => step.expected);
    expect(products).toContain(15);
    expect(steps[steps.length - 1]).toMatchObject({ phase: 'difference', expected: 2 });
    expect(divisionEngine.createProblem(458, 3).result).toBe(152);
  });

  it('assembles problems with the floor quotient as result and no terminal carries', () => {
    const problem = divisionEngine.createProblem(458, 3);
    expect(problem.operation).toBe('division');
    expect([problem.left, problem.right, problem.result]).toEqual([458, 3, 152]);
    expect(problem.model.terminalCarries).toEqual([]);
    expect(problem.model.steps).toEqual(divisionEngine.buildSteps(458, 3));
  });

  it('exposes presentation metadata (D15: the operator symbol is inert)', () => {
    expect(divisionEngine.operation).toBe('division');
    expect(divisionEngine.label).toBe('Division');
    expect(divisionEngine.operatorSymbol).toBe(':');
  });
});

describe('division engine — generation', () => {
  it('generates the forced pair under the documented draw order (dividend then divisor)', () => {
    const result = generateDivision(THREE_BY_ONE, { random: cyclingOperandRandom([[458, 3]], THREE_BY_ONE) });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect([result.problem.left, result.problem.right]).toEqual([458, 3]);
      expect(result.problem.result).toBe(152);
    }
  });

  it('rejects the previous pair but allows the swapped pair', () => {
    const rejected = generateDivision(THREE_BY_ONE, {
      random: cyclingOperandRandom([[458, 3]], THREE_BY_ONE),
      previousPair: [458, 3],
      maxAttempts: 5,
    });
    // Every forced draw duplicates the previous pair, so the budget exhausts.
    expect(rejected).toMatchObject({ ok: false, reason: 'No eligible division problem could be generated.' });

    const swapped = generateDivision(THREE_BY_ONE, {
      random: cyclingOperandRandom([[458, 3]], THREE_BY_ONE),
      previousPair: [3, 458],
    });
    expect(swapped.ok).toBe(true);
    if (swapped.ok) {
      expect([swapped.problem.left, swapped.problem.right]).toEqual([458, 3]);
    }
  });

  it('is deterministic for identical seeded inputs', () => {
    const a = generateDivision(THREE_BY_ONE, { random: createSeededRandom(42) });
    const b = generateDivision(THREE_BY_ONE, { random: createSeededRandom(42) });
    expect(a).toEqual(b);
  });

  it('enforces forbidden mode: every generated problem divides exactly', () => {
    const config: DivisionConfig = { operation: 'division', leftDigits: 2, rightDigits: 1, remainderMode: 'forbidden' };
    const random = createSeededRandom(13);
    for (let i = 0; i < 40; i += 1) {
      const result = generateDivision(config, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.problem.left % result.problem.right).toBe(0);
      }
    }
  });

  it('enforces required mode: every generated problem has a remainder ≥ 1', () => {
    const config: DivisionConfig = { operation: 'division', leftDigits: 2, rightDigits: 1, remainderMode: 'required' };
    const random = createSeededRandom(17);
    for (let i = 0; i < 40; i += 1) {
      const result = generateDivision(config, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.problem.left % result.problem.right).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('rejects divisor-1 draws under required mode and reports exhaustion', () => {
    // Divisor 1 always divides exactly, so 'required' rejects every draw within
    // the attempt budget and reports the standard exhaustion failure.
    const config: DivisionConfig = { operation: 'division', leftDigits: 1, rightDigits: 1, remainderMode: 'required' };
    const result = generateDivision(config, {
      random: cyclingOperandRandom([[7, 1]], config),
      maxAttempts: 5,
    });
    expect(result).toMatchObject({ ok: false, reason: 'No eligible division problem could be generated.' });
  });
});

describe('division engine — arithmetic verification', () => {
  it('verifies the division formula with the remainder derived from the operands', () => {
    expect(divisionEngine.verifyArithmetic(458, 3, 152)).toBe(true); // inexact, remainder 2
    expect(divisionEngine.verifyArithmetic(458, 3, 153)).toBe(false);
    expect(divisionEngine.verifyArithmetic(100, 4, 25)).toBe(true); // exact
    expect(divisionEngine.verifyArithmetic(7, 1, 7)).toBe(true); // divisor 1
    expect(divisionEngine.verifyArithmetic(3, 5, 0)).toBe(true); // divisor > dividend
    expect(divisionEngine.verifyArithmetic(3, 5, 1)).toBe(false);
  });
});