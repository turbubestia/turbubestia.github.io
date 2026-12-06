import { describe, expect, it } from 'vitest';
import type { MathStep, OperationType } from './common';
import { getCorrectHitBudget, getHitValue } from './tuning';

function makeStep(operation: OperationType): MathStep {
  return {
    operation,
    expected: 3,
    writtenDigit: 3,
    incomingCarry: 0,
    carryOut: 0,
    borrow: false,
    place: 0,
    leftDigit: 1,
    rightDigit: 2,
    role: { kind: 'column' },
  };
}

describe('damage tuning', () => {
  it('deals 2 for a correct hit on a multiplication-class step and 1 for other step classes', () => {
    expect(getHitValue('multiplication', 'correct')).toBe(2);
    expect(getHitValue('addition', 'correct')).toBe(1);
    expect(getHitValue('subtraction', 'correct')).toBe(1);
  });

  it('deals 1 for a wrong hit regardless of the step class', () => {
    expect(getHitValue('multiplication', 'wrong')).toBe(1);
    expect(getHitValue('addition', 'wrong')).toBe(1);
    expect(getHitValue('subtraction', 'wrong')).toBe(1);
  });

  it('treats a null step operation as a non-multiplication step for correct hits', () => {
    expect(getHitValue(null, 'correct')).toBe(1);
    expect(getHitValue(null, 'wrong')).toBe(1);
  });

  it('sums the correct-hit budget over model steps', () => {
    const steps = [
      makeStep('addition'),
      makeStep('multiplication'),
      makeStep('subtraction'),
    ];
    // 1 + 2 + 1 = 4
    expect(getCorrectHitBudget(steps)).toBe(4);
  });

  it('weights by STEP class, not problem operation: phase-B addition steps inside multiplication problems deal 1', () => {
    // Mirrors a 23 × 34 run: 4 multiplication steps (2 each) + 3 addition-class
    // sum steps (1 each) = 11 — the pre-refactor damage total, exactly.
    const steps = [
      makeStep('multiplication'),
      makeStep('multiplication'),
      makeStep('multiplication'),
      makeStep('multiplication'),
      makeStep('addition'),
      makeStep('addition'),
      makeStep('addition'),
    ];
    expect(getCorrectHitBudget(steps)).toBe(11);
  });

  it('returns a zero budget for an empty step list', () => {
    expect(getCorrectHitBudget([])).toBe(0);
  });
});