// Progression rule engine (MO-05).
//
// Owns the pending reward offer and the equipment loadout: offer presentation,
// equip/skip semantics, and decorative display stats. Reward generation is
// delegated to `equipment.ts`. Progression state is purely decorative and is
// never read by combat rules in `GameRules`.

import {
  computeDisplayStats,
  EMPTY_LOADOUT,
  generateRewardOffer,
  type DisplayStats,
  type EquipmentCategory,
  type EquipmentItem,
  type EquipmentLoadout,
  type GeneratedRewardOffer,
} from './equipment';

export interface ProgressionState {
  pendingReward: GeneratedRewardOffer | null;
  loadout: EquipmentLoadout;
}

export class ProgressionRules {
  private pendingReward: GeneratedRewardOffer | null = null;
  private loadout: EquipmentLoadout = { ...EMPTY_LOADOUT };
  /** Monotonically increasing counter, bumped only on real mutations (MO-02). */
  private revisionCount = 0;

  /** Read-only change indicator: increments exactly when a mutation changes state. */
  get revision(): number {
    return this.revisionCount;
  }

  get state(): ProgressionState {
    return {
      pendingReward: this.pendingReward === null ? null : { ...this.pendingReward },
      loadout: { ...this.loadout },
    };
  }

  /** Equip the offered item for a category, consuming the pending reward. */
  equipItem(category: EquipmentCategory): EquipmentItem | null {
    const offer = this.pendingReward?.[category] ?? null;
    if (offer === null) {
      return null;
    }
    this.loadout = { ...this.loadout, [category]: offer };
    this.pendingReward = null;
    this.revisionCount += 1;
    return offer;
  }

  /** Create a timed reward offer using the configured duration and elapsed session time. */
  offerReward(durationMs: number, elapsedMs: number): void {
    this.presentReward(this.createRewardOffer(durationMs, elapsedMs));
  }

  /** Generate an offer for a specific session elapsed-time checkpoint. */
  createRewardOffer(durationMs: number, elapsedMs: number): GeneratedRewardOffer {
    return generateRewardOffer(durationMs, elapsedMs);
  }

  /** Make a previously generated timed offer the active offer. */
  presentReward(offer: GeneratedRewardOffer): void {
    this.pendingReward = { ...offer };
    this.revisionCount += 1;
  }

  /** Consume the active offer without changing the loadout. */
  skipReward(): boolean {
    if (this.pendingReward === null) {
      return false;
    }
    this.pendingReward = null;
    this.revisionCount += 1;
    return true;
  }

  /** Decorative display stats derived from the current loadout and math level. */
  getDisplayStats(mathLevel: number): DisplayStats {
    return computeDisplayStats(this.loadout, mathLevel);
  }
}