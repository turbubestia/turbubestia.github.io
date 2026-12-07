import { describe, expect, it } from 'vitest';
import type { ColumnStep } from './common';
import { generateSubtraction, subtractionEngine, validateSubtractionConfig } from './subtraction';
import { createSeededRandom } from './common';

describe('subtraction engine', () => {
  it('orders steps least-significant-first and resolves borrowing in-column (100 - 1)', () => {
    // 100 - 1 = 99.
    // Ones: 0 - 1 needs borrow → 9 (borrow fact). Tens: 0 - 0 with borrowIn → 9 (borrow).
    // Hundreds: 1 - 0 with borrowIn → 0.
    const steps = subtractionEngine.buildSteps(100, 1);

    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchObject({ leftDigit: 0, rightDigit: 1, expected: 9, writtenDigit: 9, borrow: true, place: 0 });
    expect(steps[1]).toMatchObject({ leftDigit: 0, rightDigit: 0, expected: 9, writtenDigit: 9, borrow: true, place: 1 });
    expect(steps[2]).toMatchObject({ leftDigit: 1, rightDigit: 0, expected: 0, writtenDigit: 0, borrow: false, place: 2 });
    // Subtraction never auto-places terminal carries.
    expect(subtractionEngine.createProblem(100, 1).model.terminalCarries).toEqual([]);
  });

  it('handles a no-borrow subtraction (54 - 23)', () => {
    const steps = subtractionEngine.buildSteps(54, 23);
    expect(steps).toHaveLength(2);
    expect(steps[0]).toMatchObject({ leftDigit: 4, rightDigit: 3, expected: 1, borrow: false });
    expect(steps[1]).toMatchObject({ leftDigit: 5, rightDigit: 2, expected: 3, borrow: false });
  });

  it('rejects digit counts outside 1–4', () => {
    expect(validateSubtractionConfig({ operation: 'subtraction', leftDigits: 0, rightDigits: 2 })).toBe('Left operand digit count must be between 1 and 4.');
    expect(validateSubtractionConfig({ operation: 'subtraction', leftDigits: 5, rightDigits: 2 })).toBe('Left operand digit count must be between 1 and 4.');
    expect(validateSubtractionConfig({ operation: 'subtraction', leftDigits: 2, rightDigits: 0 })).toBe('Right operand digit count must be between 1 and 4.');
    expect(validateSubtractionConfig({ operation: 'subtraction', leftDigits: 2, rightDigits: 2 })).toBeNull();
  });

  it('generates non-negative problems that respect maxDifference', () => {
    const random = createSeededRandom(13);
    for (let i = 0; i < 50; i += 1) {
      const result = generateSubtraction({ operation: 'subtraction', leftDigits: 2, rightDigits: 2, maxDifference: 40 }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.problem.result).toBeGreaterThanOrEqual(0);
        expect(result.problem.result).toBeLessThanOrEqual(40);
        expect(result.problem.result).toBe(result.problem.left - result.problem.right);
      }
    }
  });

  it('enforces required borrow mode', () => {
    const random = createSeededRandom(17);
    for (let i = 0; i < 30; i += 1) {
      const result = generateSubtraction({ operation: 'subtraction', leftDigits: 2, rightDigits: 2, borrowMode: 'required' }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        // The subtraction engine only builds column-member steps; mechanical union narrowing.
        const steps = subtractionEngine.buildSteps(result.problem.left, result.problem.right) as readonly ColumnStep[];
        expect(steps.some((step) => step.borrow)).toBe(true);
      }
    }
  });

  it('enforces forbidden borrow mode', () => {
    const random = createSeededRandom(19);
    for (let i = 0; i < 30; i += 1) {
      const result = generateSubtraction({ operation: 'subtraction', leftDigits: 2, rightDigits: 2, borrowMode: 'forbidden' }, { random });
      expect(result.ok).toBe(true);
      if (result.ok) {
        // The subtraction engine only builds column-member steps; mechanical union narrowing.
        const steps = subtractionEngine.buildSteps(result.problem.left, result.problem.right) as readonly ColumnStep[];
        expect(steps.every((step) => !step.borrow)).toBe(true);
      }
    }
  });

  it('is deterministic for identical seeded inputs', () => {
    const config: import('./common').SubtractionConfig = { operation: 'subtraction', leftDigits: 2, rightDigits: 2 };
    const a = generateSubtraction(config, { random: createSeededRandom(42) });
    const b = generateSubtraction(config, { random: createSeededRandom(42) });
    expect(a).toEqual(b);
  });

  it('verifies its arithmetic formula and exposes presentation metadata', () => {
    expect(subtractionEngine.verifyArithmetic(94, 49, 45)).toBe(true);
    expect(subtractionEngine.verifyArithmetic(94, 49, 46)).toBe(false);
    expect(subtractionEngine.operation).toBe('subtraction');
    expect(subtractionEngine.layoutKind).toBe('column');
  });
});