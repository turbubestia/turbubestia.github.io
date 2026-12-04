import { describe, expect, it } from 'vitest';
import { ProgressionRules } from './progression';

describe('progression rules: timed reward offers and decorative stats', () => {
  it('starts with no pending offer and an empty loadout', () => {
    const progression = new ProgressionRules();
    expect(progression.state.pendingReward).toBeNull();
    expect(progression.state.loadout).toEqual({ melee: null, range: null, armor: null });
  });

  it('creating an offer does not make it pending until presented', () => {
    const progression = new ProgressionRules();
    const offer = progression.createRewardOffer(300_000, 30_000);
    expect(progression.state.pendingReward).toBeNull();

    progression.presentReward(offer);
    expect(progression.state.pendingReward).not.toBeNull();
  });

  it('creates a non-empty first-tier offer at the start of the session', () => {
    const progression = new ProgressionRules();

    progression.offerReward(300_000, 30_000);

    expect(progression.state.pendingReward?.melee.tier).toBe(1);
    expect(progression.state.pendingReward?.range.tier).toBe(1);
    expect(progression.state.pendingReward?.armor.tier).toBe(1);
  });

  it('selects tiers by elapsed time and falls back to the highest available catalog tier', () => {
    const progression = new ProgressionRules();

    progression.offerReward(120_000, 60_000);

    expect(progression.state.pendingReward?.melee.tier).toBe(3);
    expect(progression.state.pendingReward?.range.tier).toBe(2);
    expect(progression.state.pendingReward?.armor.tier).toBe(4);
  });

  it('selecting an item replaces only that category and consumes the reward', () => {
    const progression = new ProgressionRules();
    progression.offerReward(120_000, 0);

    const equipped = progression.equipItem('melee');
    expect(equipped).not.toBeNull();
    expect(progression.state.loadout.melee?.tier).toBe(1);
    expect(progression.state.loadout.range).toBeNull();
    expect(progression.state.pendingReward).toBeNull();
  });

  it('returns null when equipping a category with no pending offer', () => {
    const progression = new ProgressionRules();
    expect(progression.equipItem('range')).toBeNull();
  });

  it('skips the active offer without changing the loadout', () => {
    const progression = new ProgressionRules();
    progression.offerReward(120_000, 30_000);

    expect(progression.skipReward()).toBe(true);
    expect(progression.state.pendingReward).toBeNull();
    expect(progression.state.loadout).toEqual({ melee: null, range: null, armor: null });
    expect(progression.skipReward()).toBe(false);
  });

  it('derives decorative display stats from the loadout and math level', () => {
    const withGear = new ProgressionRules();
    withGear.offerReward(120_000, 0);
    withGear.equipItem('melee');

    const bare = new ProgressionRules();

    // Display stats differ but are purely decorative.
    expect(withGear.getDisplayStats(6).damage).toBeGreaterThan(bare.getDisplayStats(6).damage);
    expect(bare.getDisplayStats(6)).toEqual({ damage: 0, defense: 0, level: 0 });
  });
});

describe('progression rules: revision counter', () => {
  it('starts at zero and is not bumped by read-only access', () => {
    const progression = new ProgressionRules();
    expect(progression.revision).toBe(0);
    void progression.state;
    void progression.getDisplayStats(3);
    expect(progression.revision).toBe(0);
  });

  it('bumps on equipItem only when an item was equipped', () => {
    const progression = new ProgressionRules();
    expect(progression.equipItem('melee')).toBeNull();
    expect(progression.revision).toBe(0);

    progression.offerReward(300_000, 0);
    const before = progression.revision;
    expect(progression.equipItem('melee')).not.toBeNull();
    expect(progression.revision).toBe(before + 1);
  });

  it('bumps on presentReward and skipReward only when there is an active offer', () => {
    const progression = new ProgressionRules();
    expect(progression.skipReward()).toBe(false);
    expect(progression.revision).toBe(0);

    progression.offerReward(300_000, 0);
    const afterOffer = progression.revision;
    expect(afterOffer).toBe(1);

    expect(progression.skipReward()).toBe(true);
    expect(progression.revision).toBe(afterOffer + 1);
    expect(progression.skipReward()).toBe(false);
    expect(progression.revision).toBe(afterOffer + 1);
  });
});