import { describe, expect, it } from 'vitest';
import type { GeneratedRewardOffer } from '../game/equipment';
import {
  advanceRewardClock,
  clearRewardQueue,
  createRewardSchedulerState,
  presentDueOffer,
  queuedRewardCount,
  REWARD_INTERVAL_MS,
  type RewardProgression,
} from './rewardScheduler';

const DURATION_MS = 10 * 60_000;

function makeOffer(tier: number): GeneratedRewardOffer {
  return {
    melee: { id: `melee-${tier}`, name: 'm', category: 'melee', filename: 'm.png', tier, power: 1 },
    range: { id: `range-${tier}`, name: 'r', category: 'range', filename: 'r.png', tier, power: 1 },
    armor: { id: `armor-${tier}`, name: 'a', category: 'armor', filename: 'a.png', tier, power: 1 },
  };
}

/** Minimal progression double tracking pending offers and created tiers. */
function makeProgression(): RewardProgression & { createdTiers: number[] } {
  const createdTiers: number[] = [];
  let nextTier = 1;
  return {
    createdTiers,
    state: { pendingReward: null },
    createRewardOffer(_durationMs: number, _elapsedMs: number): GeneratedRewardOffer {
      const offer = makeOffer(nextTier);
      createdTiers.push(nextTier);
      nextTier += 1;
      return offer;
    },
    presentReward(offer: GeneratedRewardOffer): void {
      this.state.pendingReward = offer;
    },
  };
}

describe('rewardScheduler: interval cadence', () => {
  it('queues one offer per completed interval', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS * 2 + 5_000, 0, DURATION_MS, false, false, progression);
    expect(queuedRewardCount(state)).toBe(2);
    expect(state.intervalRemainderMs).toBe(5_000);
    expect(state.rewardTimeMs).toBe(REWARD_INTERVAL_MS * 2 + 5_000);
  });

  it('preserves the interval remainder across calls', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS - 1, 0, DURATION_MS, false, false, progression);
    expect(queuedRewardCount(state)).toBe(0);
    advanceRewardClock(state, 1, 0, DURATION_MS, false, false, progression);
    expect(queuedRewardCount(state)).toBe(1);
    expect(state.intervalRemainderMs).toBe(0);
  });

  it('pauses the reward clock while an offer is pending', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS, 0, DURATION_MS, false, false, progression);
    progression.presentReward(makeOffer(99));
    advanceRewardClock(state, REWARD_INTERVAL_MS * 3, 0, DURATION_MS, false, false, progression);
    expect(state.rewardTimeMs).toBe(REWARD_INTERVAL_MS);
    expect(queuedRewardCount(state)).toBe(1);
  });

  it('skips offers past the session duration unless the boss is session-ending', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    // Interval completes at active time 60s of a 60s session: allowed.
    advanceRewardClock(state, REWARD_INTERVAL_MS, 30_000, 60_000, false, false, progression);
    expect(queuedRewardCount(state)).toBe(1);

    // Interval completes past the duration: skipped without an ending boss.
    advanceRewardClock(state, REWARD_INTERVAL_MS, 60_000, 60_000, false, false, progression);
    expect(queuedRewardCount(state)).toBe(1);

    // Same interval with a session-ending boss: queued.
    advanceRewardClock(state, REWARD_INTERVAL_MS, 60_000, 60_000, true, false, progression);
    expect(queuedRewardCount(state)).toBe(2);
  });

  it('presents a due offer immediately while awaiting advancement', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS, 0, DURATION_MS, false, true, progression);
    expect(progression.state.pendingReward).not.toBeNull();
    expect(queuedRewardCount(state)).toBe(0);
  });

  it('presents a queued offer immediately while awaiting advancement', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS * 2, 0, DURATION_MS, false, false, progression);
    expect(queuedRewardCount(state)).toBe(2);
    advanceRewardClock(state, 0, 0, DURATION_MS, false, true, progression);
    expect(progression.state.pendingReward).not.toBeNull();
    expect(queuedRewardCount(state)).toBe(1);
  });
});

describe('rewardScheduler: due-offer presentation', () => {
  it('presents the next queued offer when none is pending', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS * 2, 0, DURATION_MS, false, false, progression);
    expect(presentDueOffer(state, progression)).toBe(true);
    expect(progression.state.pendingReward).not.toBeNull();
    expect(queuedRewardCount(state)).toBe(1);
  });

  it('does not present while an offer is already pending', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS, 0, DURATION_MS, false, false, progression);
    progression.presentReward(makeOffer(99));
    expect(presentDueOffer(state, progression)).toBe(false);
    expect(queuedRewardCount(state)).toBe(1);
  });

  it('does not present when the queue is empty', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    expect(presentDueOffer(state, progression)).toBe(false);
  });

  it('clearRewardQueue drops all queued offers', () => {
    const state = createRewardSchedulerState();
    const progression = makeProgression();
    advanceRewardClock(state, REWARD_INTERVAL_MS * 2, 0, DURATION_MS, false, false, progression);
    clearRewardQueue(state);
    expect(queuedRewardCount(state)).toBe(0);
  });
});