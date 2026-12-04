// Problem selection collaborator (MO-01).
//
// Framework-free owner of problem generation from the enabled configs: a random
// starting config, rotation through the rest, and duplicate-operand rejection
// against the immediately previous pair. Generation is delegated to the math
// domain's `generateProblem`; randomness is injected.

import type { GeneratedProblem, ProblemConfig, RandomSource } from '../math';
import { generateProblem } from '../math';

/** The mutable problem-selection state. Owned by the coordinator, mutated here. */
export interface ProblemSelectorState {
  /** The last generated problem's operand pair, used for duplicate rejection. */
  previousPair: readonly [number, number] | null;
}

/** Create a fresh problem selector state. */
export function createProblemSelectorState(): ProblemSelectorState {
  return { previousPair: null };
}

/**
 * Generate a problem from the enabled configs, trying a random starting config
 * and rotating through the rest. Each candidate rejects an exact duplicate of
 * the immediately previous operand pair (swapped pairs are allowed). Returns
 * null when no config can produce a problem.
 */
export function selectProblem(
  state: ProblemSelectorState,
  configs: readonly ProblemConfig[],
  random: RandomSource,
): GeneratedProblem | null {
  if (configs.length === 0) {
    return null;
  }
  const start = Math.floor(random() * configs.length) % configs.length;
  for (let i = 0; i < configs.length; i += 1) {
    const config = configs[(start + i) % configs.length];
    const result = generateProblem(config, { previousPair: state.previousPair ?? undefined, random });
    if (result.ok) {
      state.previousPair = [result.problem.left, result.problem.right];
      return result.problem;
    }
  }
  return null;
}