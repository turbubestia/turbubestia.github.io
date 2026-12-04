// Setup-feasibility helpers for the Mathcraft math domain.
//
// Estimates how many distinct problems a set of enabled configs can produce,
// so the setup UI can block configurations that are too narrow to play.

import { digitRange, type ProblemConfig } from './common';

/** Minimum number of distinct problems required for a setup to be feasible. */
export const MIN_DISTINCT_PROBLEMS = 5;

/**
 * Counts the distinct possible problems for the enabled configs using a simple
 * closed-form formula over operand digit ranges: each config contributes
 * (size of leftDigits range) × (size of rightDigits range), where the range for
 * a digit count is [10^(n-1), 10^n − 1] (no leading zeros). The per-config
 * counts are summed across configs.
 */
export function countDistinctProblems(configs: readonly ProblemConfig[]): number {
  return configs.reduce((total, config) => {
    const left = digitRange(config.leftDigits);
    const right = digitRange(config.rightDigits);
    const leftSize = left.max - left.min + 1;
    const rightSize = right.max - right.min + 1;
    return total + leftSize * rightSize;
  }, 0);
}

/** Whether the enabled configs can produce at least MIN_DISTINCT_PROBLEMS problems. */
export function isSetupFeasible(configs: readonly ProblemConfig[]): boolean {
  return countDistinctProblems(configs) >= MIN_DISTINCT_PROBLEMS;
}