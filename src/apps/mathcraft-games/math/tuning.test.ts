import { describe, expect, it } from 'vitest';
import type { ArithmeticStepSnapshot } from './common';
import { getCorrectHitBudget, getHitValue } from './tuning';

function makeSnapshot(stepOperation: ArithmeticStepSnapshot['stepOperation']): ArithmeticStepSnapshot {
  return {
    stepIndex: 0,
    problemOperation: 'addition',
    stepOperation,
    operandCount: 2,
    expected: 3,
    rowTypes: [],
    problemMatrix: [],
    operatorLines: [],
  };
}

describe('damage tuning', () => {
  it('deals 2 for a correct hit on a multiplication step and 1 for other operations', () => {
    expect(getHitValue('multiplication', 'correct')).toBe(2);
    expect(getHitValue('addition', 'correct')).toBe(1);
    expect(getHitValue('subtraction', 'correct')).toBe(1);
  });

  it('deals 1 for a wrong hit regardless of the step operation', () => {
    expect(getHitValue('multiplication', 'wrong')).toBe(1);
    expect(getHitValue('addition', 'wrong')).toBe(1);
    expect(getHitValue('subtraction', 'wrong')).toBe(1);
  });

  it('treats a null step operation as a non-multiplication step for correct hits', () => {
    expect(getHitValue(null, 'correct')).toBe(1);
    expect(getHitValue(null, 'wrong')).toBe(1);
  });

  it('sums the correct-hit budget over step snapshots', () => {
    const snapshots = [
      makeSnapshot('addition'),
      makeSnapshot('multiplication'),
      makeSnapshot('subtraction'),
    ];
    // 1 + 2 + 1 = 4
    expect(getCorrectHitBudget(snapshots)).toBe(4);
  });

  it('ignores snapshots with a null step operation in the budget', () => {
    const snapshots = [
      makeSnapshot(null),
      makeSnapshot('multiplication'),
      makeSnapshot(null),
    ];
    expect(getCorrectHitBudget(snapshots)).toBe(2);
  });

  it('returns a zero budget for an empty snapshot list', () => {
    expect(getCorrectHitBudget([])).toBe(0);
  });
});