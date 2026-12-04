// Reward scheduling collaborator (MO-01).
//
// Framework-free owner of the timed reward cadence: the interval-remainder
// clock, the queued offers, and due-offer presentation. Offer creation is
// delegated to the injected progression rules; nothing here reads time or
// randomness directly. The coordinator drives `advanceRewardClock` from its
// tick and `presentDueOffer` after equip/skip/solve resolutions.

import type { GeneratedRewardOffer } from '../game/equipment';

/** The reward-cadence interval (30 seconds of reward time per offer). */
export const REWARD_INTERVAL_MS = 30_000;

/** The progression surface the reward scheduler needs (ProgressionRules satisfies it). */
export interface RewardProgression {
  readonly state: { pendingReward: GeneratedRewardOffer | null };
  createRewardOffer(durationMs: number, elapsedMs: number): GeneratedRewardOffer;
  presentReward(offer: GeneratedRewardOffer): void;
}

/** The mutable reward-scheduling state. Owned by the coordinator, mutated here. */
export interface RewardSchedulerState {
  /** Cumulative reward time in ms (drives offer tiers). */
  rewardTimeMs: number;
  /** Progress toward the next interval boundary (ms). */
  intervalRemainderMs: number;
  /** Timed offers waiting behind the active offer. */
  queue: GeneratedRewardOffer[];
}

/** Create a fresh reward scheduler state. */
export function createRewardSchedulerState(): RewardSchedulerState {
  return { rewardTimeMs: 0, intervalRemainderMs: 0, queue: [] };
}

/** Number of timed offers waiting behind the active offer. */
export function queuedRewardCount(state: RewardSchedulerState): number {
  return state.queue.length;
}

/**
 * Present the next queued offer when no offer is pending. Returns true when an
 * offer was presented.
 */
export function presentDueOffer(state: RewardSchedulerState, progression: RewardProgression): boolean {
  if (progression.state.pendingReward !== null) {
    return false;
  }
  const offer = state.queue.shift();
  if (offer === undefined) {
    return false;
  }
  progression.presentReward(offer);
  return true;
}

/**
 * Advance the reward clock by `ms`. While an offer is pending, reward time is
 * paused (the cadence waits for the student to resolve it). Otherwise the clock
 * advances in interval-sized slices; each completed interval queues one offer,
 * created with the elapsed active time at the interval boundary. Offers past
 * the session duration are skipped unless the boss is session-ending (the
 * ending-boss fight may run past expiration and still offers rewards). When
 * the session awaits advancement, a due offer is presented immediately.
 */
export function advanceRewardClock(
  state: RewardSchedulerState,
  ms: number,
  activeTimeMs: number,
  durationMs: number,
  bossIsSessionEnding: boolean,
  awaitingAdvance: boolean,
  progression: RewardProgression,
): void {
  if (progression.state.pendingReward !== null) {
    return;
  }

  if (awaitingAdvance && state.queue.length > 0) {
    presentDueOffer(state, progression);
    return;
  }

  const elapsedAtStart = activeTimeMs;
  let activeOffsetMs = 0;
  let remainingMs = ms;

  while (remainingMs > 0) {
    const untilIntervalMs = REWARD_INTERVAL_MS - state.intervalRemainderMs;
    const advanceMs = Math.min(remainingMs, untilIntervalMs);
    state.rewardTimeMs += advanceMs;
    state.intervalRemainderMs += advanceMs;
    activeOffsetMs += advanceMs;
    remainingMs -= advanceMs;

    if (state.intervalRemainderMs < REWARD_INTERVAL_MS) {
      continue;
    }

    state.intervalRemainderMs = 0;
    const activeTimeAtOffer = elapsedAtStart + activeOffsetMs;
    if (activeTimeAtOffer <= durationMs || bossIsSessionEnding) {
      state.queue.push(progression.createRewardOffer(durationMs, state.rewardTimeMs));
    }

    if (awaitingAdvance) {
      presentDueOffer(state, progression);
      if (progression.state.pendingReward !== null) {
        return;
      }
    }
  }
}

/** Drop all queued offers (session end). */
export function clearRewardQueue(state: RewardSchedulerState): void {
  state.queue = [];
}