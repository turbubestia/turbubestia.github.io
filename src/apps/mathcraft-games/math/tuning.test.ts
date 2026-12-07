import { describe, expect, it } from 'vitest';
import type { MathStep, OperationType } from './common';
import { OPERATION_ENGINES } from './registry';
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

  it('deals exactly 1 for division steps, correct or wrong, by explicit decision (D3/LD-10)', () => {
    expect(getHitValue('division', 'correct')).toBe(1);
    expect(getHitValue('division', 'wrong')).toBe(1);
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

describe('damage equivalence over generated problems', () => {
  it('matches the pre-refactor budget on mixed-step-class multiplication (23 × 34)', () => {
    const problem = OPERATION_ENGINES.multiplication.createProblem(23, 34);
    const steps = problem.model.steps;
    const multiplicationSteps = steps.filter((step) => step.operation === 'multiplication');
    const otherSteps = steps.filter((step) => step.operation !== 'multiplication');

    // Mixed step classes are present: partial-product steps (deal 2) and
    // phase-B sum steps (deal 1).
    expect(multiplicationSteps.length).toBeGreaterThan(0);
    expect(otherSteps.length).toBeGreaterThan(0);

    // Pre-refactor totals came from snapshot stepOperation with identical
    // values: 2 per multiplication-class step, 1 per any other class.
    expect(getCorrectHitBudget(steps)).toBe(2 * multiplicationSteps.length + otherSteps.length);
    // Concrete pre-refactor total for this run: 4 partial-product steps (8)
    // + 3 addition-class sum steps (3) = 11.
    expect(getCorrectHitBudget(steps)).toBe(11);
  });

  it('keeps single-product multiplication at one 2-damage step (3 × 9)', () => {
    const problem = OPERATION_ENGINES.multiplication.createProblem(3, 9);
    expect(problem.model.steps).toHaveLength(1);
    expect(problem.model.steps[0].operation).toBe('multiplication');
    expect(getCorrectHitBudget(problem.model.steps)).toBe(2);
  });

  it('budgets a division run at exactly its step count (4n − 1 steps, 1 damage each)', () => {
    const steps = OPERATION_ENGINES.division.buildSteps(458, 3);
    expect(steps).toHaveLength(11);
    expect(getCorrectHitBudget(steps)).toBe(steps.length);
  });
});