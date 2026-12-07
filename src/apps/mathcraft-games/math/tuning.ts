// Damage-tuning rules for the Mathcraft math domain.
//
// This module is the balance source of truth: all hit-value and
// correct-hit-budget numbers used by the lifecycle and session layers are
// defined here. Change damage values only in this file.
//
// Hit-value knowledge is a balance concern, not engine knowledge: no operation
// engine exposes damage/hit values (decision D3), and tuning reads only the
// presentation-free step model — never render structures (matrix cells, row
// kinds, operator lines). Weighting keys off the STEP's operation class, so
// phase-B addition steps inside multiplication problems deal 1, not 2.

import type { MathStep, OperationType } from './common';
import type { HitOutcome } from './lifecycle';

/**
 * Damage value of a single hit: a correct hit on a multiplication-class step deals 2,
 * a correct hit on a division-class step deals 1 by design (D3/LD-10 — every
 * division step deals 1, an explicit decision rather than a fallback), a correct
 * hit on any other step class deals 1, and a wrong hit always deals 1.
 */
export function getHitValue(stepOperation: OperationType | null, outcome: HitOutcome): number {
  if (outcome === 'correct') {
    // Operation-based damage per spec: multiplication steps deal 2, all others deal 1.
    if (stepOperation === 'multiplication') {
      return 2;
    }
    if (stepOperation === 'division') {
      // Explicit division treatment (D3): 1 damage by decision, pinned by test.
      return 1;
    }
    return 1;
  }
  return 1;
}

/**
 * Total damage a fully-correct run of the problem deals: the sum of correct-hit
 * values over every step in the model (2 per multiplication-class step, 1 per
 * any other step class). Steps are the model's ordered student answers — the
 * terminal projection contributes nothing, matching the pre-retirement snapshot
 * semantics where null step operations added no budget.
 */
export function getCorrectHitBudget(steps: readonly MathStep[]): number {
  return steps.reduce((total, step) => total + getHitValue(step.operation, 'correct'), 0);
}