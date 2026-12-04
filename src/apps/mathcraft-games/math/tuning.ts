// Damage-tuning rules for the Mathcraft math domain.
//
// This module is the balance source of truth: all hit-value and
// correct-hit-budget numbers used by the lifecycle and session layers are
// defined here. Change damage values only in this file.

import type { ArithmeticStepSnapshot, OperationType } from './common';
import type { HitOutcome } from './lifecycle';

/**
 * Damage value of a single hit: a correct hit on a multiplication step deals 2,
 * a correct hit on any other step deals 1, and a wrong hit always deals 1.
 */
export function getHitValue(stepOperation: OperationType | null, outcome: HitOutcome): number {
  if (outcome === 'correct') {
    // Operation-based damage per spec: multiplication steps deal 2, all others deal 1.
    return stepOperation === 'multiplication' ? 2 : 1;
  }
  return 1;
}

/**
 * Total damage a fully-correct run of the problem deals: the sum of correct-hit
 * values over every step snapshot (2 per multiplication step, 1 per other
 * non-null step operation; null step operations contribute nothing).
 */
export function getCorrectHitBudget(snapshots: readonly ArithmeticStepSnapshot[]): number {
  // Sum: 2 per multiplication step + 1 per addition/subtraction step.
  return snapshots.reduce((total, snapshot) => {
    if (snapshot.stepOperation === null) return total;
    return total + (snapshot.stepOperation === 'multiplication' ? 2 : 1);
  }, 0);
}