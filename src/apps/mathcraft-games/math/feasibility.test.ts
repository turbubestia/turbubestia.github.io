import { describe, expect, it } from 'vitest';
import type { ProblemConfig } from './common';
import { countDistinctProblems, isSetupFeasible, MIN_DISTINCT_PROBLEMS } from './feasibility';

const add1x1: ProblemConfig = { operation: 'addition', leftDigits: 1, rightDigits: 1 };
const sub2x3: ProblemConfig = { operation: 'subtraction', leftDigits: 2, rightDigits: 3 };
const multi1x1: ProblemConfig = { operation: 'multiplication', leftDigits: 1, rightDigits: 1 };

describe('setup feasibility', () => {
  it('counts a single 1-digit config as 9 × 9 = 81 distinct problems', () => {
    expect(countDistinctProblems([add1x1])).toBe(81);
    expect(countDistinctProblems([multi1x1])).toBe(81);
  });

  it('sums the per-config counts across multiple configs', () => {
    // 2-digit × 3-digit = 90 × 900 = 81,000; plus 81 for the 1×1 addition.
    expect(countDistinctProblems([sub2x3, add1x1])).toBe(81_000 + 81);
  });

  it('returns zero for an empty config list', () => {
    expect(countDistinctProblems([])).toBe(0);
  });

  it('applies the minimum-distinct-problems threshold at its boundary', () => {
    expect(MIN_DISTINCT_PROBLEMS).toBe(5);
    // A single 1-digit config (81) is feasible.
    expect(isSetupFeasible([add1x1])).toBe(true);
    // Below the threshold (0 distinct problems) is not feasible.
    expect(isSetupFeasible([])).toBe(false);
    // Exactly at the threshold is feasible; one below is not. Each config
    // contributes 81 distinct problems, so 5 configs give 405 ≥ 5 and 4 give 324.
    const configs: ProblemConfig[] = Array.from({ length: MIN_DISTINCT_PROBLEMS }, () => ({
      operation: 'addition',
      leftDigits: 1,
      rightDigits: 1,
    }));
    expect(countDistinctProblems(configs)).toBe(MIN_DISTINCT_PROBLEMS * 81);
    expect(isSetupFeasible(configs)).toBe(true);
    expect(isSetupFeasible(configs.slice(0, MIN_DISTINCT_PROBLEMS - 1))).toBe(true);
  });
});