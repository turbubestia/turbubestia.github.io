// Boss scheduling collaborator (MO-01).
//
// Framework-free owner of the boss trigger rules: five-minute active-time
// checkpoints, the session-ending trigger at expiration, trigger coalescing so
// encounters never overlap, and the queued boss problem lifecycles. Problem
// generation is injected; nothing here reads time or randomness directly.

import type { GeneratedProblem } from '../math';
import type { ProblemLifecycle } from '../math/lifecycle';

const MINUTE_MS = 60_000;
/** A boss becomes due at each five-minute active-time checkpoint. */
export const BOSS_CHECKPOINT_MS = 5 * MINUTE_MS;
/** A due boss queues exactly three problems, one per heart. */
export const BOSS_QUEUE_SIZE = 3;

/** The mutable boss-scheduling state. Owned by the coordinator, mutated here. */
export interface BossSchedulerState {
  /** The next five-minute checkpoint that has not yet fired (ms of active time). */
  nextCheckpointMs: number;
  /** A boss is due but not yet started because a problem is still active. */
  pending: boolean;
  /** The pending (or active) boss ends the session when it concludes. */
  isSessionEnding: boolean;
  /** The problems still queued behind the active boss heart. */
  queue: ProblemLifecycle[];
}

/** Create a fresh boss scheduler state for a session. */
export function createBossSchedulerState(): BossSchedulerState {
  return {
    nextCheckpointMs: BOSS_CHECKPOINT_MS,
    pending: false,
    isSessionEnding: false,
    queue: [],
  };
}

/**
 * Mark checkpoints/expiration that have become due as boss triggers. Each
 * five-minute checkpoint fires once (never at or beyond expiration); the
 * expiration trigger fires whenever active time reaches the session duration.
 */
export function evaluateTriggers(
  state: BossSchedulerState,
  activeTimeMs: number,
  durationMs: number,
): void {
  while (state.nextCheckpointMs <= activeTimeMs && state.nextCheckpointMs < durationMs) {
    markBossDue(state, false);
    state.nextCheckpointMs += BOSS_CHECKPOINT_MS;
  }
  if (activeTimeMs >= durationMs) {
    markBossDue(state, true);
  }
}

/**
 * Record that a boss is due. Coincident or overlapping triggers coalesce into a
 * single pending boss so encounters never overlap: while a boss is already
 * pending, only the session-ending flag can still be upgraded.
 */
export function markBossDue(state: BossSchedulerState, isSessionEnding: boolean): void {
  if (state.pending) {
    if (isSessionEnding) {
      state.isSessionEnding = true;
    }
    return;
  }
  state.pending = true;
  state.isSessionEnding = isSessionEnding;
}

/**
 * Generate exactly three boss problems (one per heart) using the injected
 * generator. Setup feasibility guarantees at least three distinct problems are
 * possible, so generation assumes the generator always succeeds and there is
 * no runtime shortfall handling (MO-11 revised).
 */
export function generateBossProblems(generate: () => GeneratedProblem): GeneratedProblem[] {
  const problems: GeneratedProblem[] = [];
  for (let i = 0; i < BOSS_QUEUE_SIZE; i += 1) {
    problems.push(generate());
  }
  return problems;
}

/** Pop the next queued boss problem, or null when the queue is empty. */
export function shiftBossQueue(state: BossSchedulerState): ProblemLifecycle | null {
  return state.queue.shift() ?? null;
}

/** Clear the boss queue and pending flags (session end / fight conclusion). */
export function clearBossQueue(state: BossSchedulerState): void {
  state.queue = [];
  state.pending = false;
  state.isSessionEnding = false;
}