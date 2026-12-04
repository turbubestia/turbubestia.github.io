// Session metrics collaborator (MO-01).
//
// Framework-free owner of the summary counters derived from observed math
// events. The coordinator feeds every lifecycle event through `observeEvent`;
// the metrics module derives attempted-step, accuracy, and damage counters
// without re-implementing any game rule.

import type { MathEvent } from '../math/lifecycle';

/** The metrics reported when a session ends (MGP4-05). */
export interface SessionSummary {
  questionsAttempted: number;
  questionsCompleted: number;
  stepAttempts: number;
  acceptedSteps: number;
  /** Accepted steps divided by total step attempts; 0 when no steps were attempted. */
  stepAccuracy: number;
  totalDamageDealt: number;
  totalActiveTimeMs: number;
  bossesDefeated: number;
  equipmentEarned: number;
}

/** The mutable metrics counters. Owned by the coordinator, mutated here. */
export interface SessionMetricsState {
  questionsAttempted: number;
  questionsCompleted: number;
  stepAttempts: number;
  acceptedSteps: number;
  totalDamageDealt: number;
  bossesDefeated: number;
  equipmentEarned: number;
}

/** Create a fresh metrics state with all counters at zero. */
export function createSessionMetricsState(): SessionMetricsState {
  return {
    questionsAttempted: 0,
    questionsCompleted: 0,
    stepAttempts: 0,
    acceptedSteps: 0,
    totalDamageDealt: 0,
    bossesDefeated: 0,
    equipmentEarned: 0,
  };
}

/**
 * Derive summary counters from an observed math event (no rule
 * re-implementation). Correct hits count as accepted steps and add their value
 * to total damage; solved events count a completed question.
 */
export function observeEvent(state: SessionMetricsState, event: MathEvent): void {
  switch (event.type) {
    case 'hit':
      state.stepAttempts += 1;
      if (event.outcome === 'correct') {
        state.acceptedSteps += 1;
        state.totalDamageDealt += event.value;
      }
      break;
    case 'solved':
      state.questionsCompleted += 1;
      break;
  }
}

/** Assemble the summary from the tracked counters and read-only session values. */
export function getSummary(state: SessionMetricsState, activeTimeMs: number): SessionSummary {
  const stepAccuracy = state.stepAttempts > 0 ? state.acceptedSteps / state.stepAttempts : 0;
  return {
    questionsAttempted: state.questionsAttempted,
    questionsCompleted: state.questionsCompleted,
    stepAttempts: state.stepAttempts,
    acceptedSteps: state.acceptedSteps,
    stepAccuracy,
    totalDamageDealt: state.totalDamageDealt,
    totalActiveTimeMs: activeTimeMs,
    bossesDefeated: state.bossesDefeated,
    equipmentEarned: state.equipmentEarned,
  };
}