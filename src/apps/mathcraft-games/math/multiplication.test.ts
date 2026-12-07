import { describe, expect, it } from 'vitest';
import type { ColumnStep, ColumnWorkSnapshot } from './common';
import { projectSnapshot } from './columnProjection';
import { generateMultiplication, multiplicationEngine, validateMultiplicationConfig } from './multiplication';
import { createSeededRandom } from './common';

describe('multiplication engine', () => {
  it('uses the digit-by-digit model for 23 × 34 (4 mult steps + 3 add steps)', () => {
    // Spec example:
    //   Phase A: 3×4=12, 2×4+1=9, 3×3=9, 2×3=6
    //   Phase B: 2+0=2, 9+9=18, 6+1=7  → result 782
    const steps = multiplicationEngine.buildSteps(23, 34);

    expect(steps).toHaveLength(7);

    // Phase A (multiplication steps), least-significant right digit first.
    expect(steps[0]).toMatchObject({ operation: 'multiplication', leftDigit: 3, rightDigit: 4, incomingCarry: 0, expected: 12, writtenDigit: 2, carryOut: 1, place: 0, role: { kind: 'partial-product', partialIndex: 0, lastInPartial: false } });
    expect(steps[1]).toMatchObject({ operation: 'multiplication', leftDigit: 2, rightDigit: 4, incomingCarry: 1, expected: 9, carryOut: 0, place: 1, role: { kind: 'partial-product', partialIndex: 0, lastInPartial: true } });
    expect(steps[2]).toMatchObject({ operation: 'multiplication', leftDigit: 3, rightDigit: 3, incomingCarry: 0, expected: 9, carryOut: 0, place: 1, role: { kind: 'partial-product', partialIndex: 1, lastInPartial: false } });
    expect(steps[3]).toMatchObject({ operation: 'multiplication', leftDigit: 2, rightDigit: 3, incomingCarry: 0, expected: 6, carryOut: 0, place: 2, role: { kind: 'partial-product', partialIndex: 1, lastInPartial: true } });

    // Phase B (partial-product addition) steps are 'addition'-class steps —
    // they deal damage 1, not 2 (per-step-class weighting trap).
    expect(steps[4]).toMatchObject({ operation: 'addition', expected: 2, carryOut: 0, place: 0, role: { kind: 'column' } });
    expect(steps[5]).toMatchObject({ operation: 'addition', expected: 18, carryOut: 1, place: 1 });
    expect(steps[6]).toMatchObject({ operation: 'addition', incomingCarry: 1, expected: 7, carryOut: 0, place: 2 });

    // No final-step carries in this problem → no auto-placed terminal facts.
    expect(multiplicationEngine.createProblem(23, 34).model.terminalCarries).toEqual([]);
  });

  it('produces a single step for a 1×1 multiplication (4 × 6 = 24)', () => {
    const steps = multiplicationEngine.buildSteps(4, 6);
    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({ operation: 'multiplication', leftDigit: 4, rightDigit: 6, expected: 24, writtenDigit: 4, carryOut: 2, place: 0 });
    // The final carry is an auto-placed fact (the leading digit of the product).
    expect(multiplicationEngine.createProblem(4, 6).model.terminalCarries).toEqual([
      { kind: 'partial-product', value: 2, place: 1, partialIndex: 0 },
    ]);
  });

  it('omits partial-product addition steps for a 2×1 multiplication (23 × 4 = 92)', () => {
    const randomValues = [0.15, 0.34];
    const generated = generateMultiplication(
      { operation: 'multiplication', leftDigits: 2, rightDigits: 1 },
      { random: () => randomValues.shift() ?? 0 },
    );
    expect(generated.ok).toBe(true);
    if (!generated.ok) return;

    const total = generated.problem.model.steps.length;
    const projections = Array.from({ length: total + 1 }, (_, cursor) => projectSnapshot(generated.problem, cursor));
    expect(projections.map((snapshot) => snapshot.stepOperation)).toEqual(['multiplication', 'multiplication', null]);
    expect(projections.map((snapshot) => snapshot.expected)).toEqual([12, 9, null]);
  });

  it('rejects digit counts outside 1–4', () => {
    expect(validateMultiplicationConfig({ operation: 'multiplication', leftDigits: 0, rightDigits: 2 })).toBe('Left operand digit count must be between 1 and 4.');
    expect(validateMultiplicationConfig({ operation: 'multiplication', leftDigits: 5, rightDigits: 2 })).toBe('Left operand digit count must be between 1 and 4.');
    expect(validateMultiplicationConfig({ operation: 'multiplication', leftDigits: 2, rightDigits: 0 })).toBe('Right operand digit count must be between 1 and 4.');
    expect(validateMultiplicationConfig({ operation: 'multiplication', leftDigits: 2, rightDigits: 2 })).toBeNull();
  });

  it('generates problems whose result equals the product', () => {
    const random = createSeededRandom(23);
    for (let i = 0; i < 40; i += 1) {
      const result = generateMultiplication({ operation: 'multiplication', leftDigits: 2, rightDigits: 1 }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.problem.result).toBe(result.problem.left * result.problem.right);
      }
    }
  });

  it('exposes shifted partial products and the final answer in the projected work', () => {
    const random = createSeededRandom(41);
    for (let i = 0; i < 40; i += 1) {
      const result = generateMultiplication({ operation: 'multiplication', leftDigits: 2, rightDigits: 2 }, { random });
      expect(result.ok).toBe(true);
      if (!result.ok) continue;
      const { problem } = result;
      // Column-family case: narrow the render-snapshot union to the column member.
      const complete = projectSnapshot(problem, problem.model.steps.length) as ColumnWorkSnapshot;
      expect(complete.stepIndex).toBeNull();
      expect(complete.problemMatrix.at(-1)?.map((cell) => (cell.kind === 'value' ? String(cell.value) : '')).join('')).toBe(String(problem.result));
    }
  });

  it('applies factor range constraints for single-digit-style configs', () => {
    const random = createSeededRandom(29);
    for (let i = 0; i < 40; i += 1) {
      const result = generateMultiplication({ operation: 'multiplication', leftDigits: 1, rightDigits: 1, minFactor: 2, maxFactor: 5 }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.problem.left).toBeGreaterThanOrEqual(2);
        expect(result.problem.left).toBeLessThanOrEqual(5);
        expect(result.problem.right).toBeGreaterThanOrEqual(2);
        expect(result.problem.right).toBeLessThanOrEqual(5);
      }
    }
  });

  it('enforces forbidden carry mode on Phase A steps only', () => {
    const random = createSeededRandom(31);
    for (let i = 0; i < 40; i += 1) {
      const result = generateMultiplication({ operation: 'multiplication', leftDigits: 1, rightDigits: 1, carryMode: 'forbidden' }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        const phaseA = result.problem.model.steps
          // The multiplication engine only builds column-member steps; mechanical union narrowing.
          .filter((step): step is ColumnStep => step.operation === 'multiplication');
        expect(phaseA.length).toBeGreaterThan(0);
        // No Phase A carry ⟺ every phase-A column total stays below 10.
        expect(phaseA.every((step) => step.carryOut === 0 && step.expected < 10)).toBe(true);
      }
    }
  });

  it('is deterministic for identical seeded inputs', () => {
    const config: import('./common').MultiplicationConfig = { operation: 'multiplication', leftDigits: 2, rightDigits: 1 };
    const a = generateMultiplication(config, { random: createSeededRandom(42) });
    const b = generateMultiplication(config, { random: createSeededRandom(42) });
    expect(a).toEqual(b);
  });

  it('verifies its arithmetic formula and exposes presentation metadata', () => {
    expect(multiplicationEngine.verifyArithmetic(23, 34, 782)).toBe(true);
    expect(multiplicationEngine.verifyArithmetic(23, 34, 781)).toBe(false);
    expect(multiplicationEngine.operation).toBe('multiplication');
    expect(multiplicationEngine.layoutKind).toBe('column');
  });
});