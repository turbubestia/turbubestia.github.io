// Session time-clock rules (MO-01).
//
// Framework-free collaborator owning the active-time and keyboard-idle clocks.
// It decides which session states accumulate which clock and applies the
// idle-limit transition (including the defeat cap), reporting the resulting
// transitions back through callbacks so the coordinator can run its own state
// machine. All time is injected; nothing reads the wall clock.

/** One minute without keyboard input pauses the session ("Still There"). */
export const IDLE_LIMIT_MS = 60_000;

/** The session states in which the idle clock runs. */
export type IdleClockState = 'active' | 'boss-fight' | 'defeat';

/** The mutable session time clocks. Owned by the coordinator, mutated here. */
export interface SessionClocks {
  activeTimeMs: number;
  idleMs: number;
}

/** Reset the idle clock (any keyboard keypress, resume, respawn, or reward resolution). */
export function resetIdleClock(clocks: SessionClocks): void {
  clocks.idleMs = 0;
}

/**
 * Advance the session clocks by `ms` for the given session state.
 *
 * - Active time accumulates while active and during the (decorative) defeat
 *   decision; it is excluded during manual pause, idle pause, and boss fights.
 * - The one-minute keyboard-idle interval runs while the student is expected to
 *   be engaged: active play, a boss fight, and the (decorative) defeat decision.
 *   Any keyboard keypress resets it in all of these states (Q6). It never runs
 *   while a pause modal (manual/idle) is already showing, nor while a reward
 *   overlay is visible. When it reaches the one-minute limit, `onIdleLimit`
 *   fires; during defeat the coordinator must resolve the decision first, so
 *   the clock is capped at zero instead of entering an undefined
 *   idle-paused-from-defeat state.
 */
export function advanceClocks(
  clocks: SessionClocks,
  ms: number,
  state: string,
  rewardOverlayVisible: boolean,
  callbacks: {
    onActiveTimeAdvanced(): void;
    onIdleLimit(state: IdleClockState): void;
  },
): void {
  if (state === 'setup' || state === 'summary') {
    return;
  }

  // Active time accumulates while active and during the (decorative) defeat
  // decision; it is excluded during manual pause, idle pause, and boss fights.
  if (state === 'active' || state === 'defeat') {
    clocks.activeTimeMs += ms;
    callbacks.onActiveTimeAdvanced();
  }

  if (!rewardOverlayVisible && (state === 'active' || state === 'boss-fight' || state === 'defeat')) {
    clocks.idleMs += ms;
    if (clocks.idleMs >= IDLE_LIMIT_MS) {
      if (state === 'defeat') {
        // The defeat decision must be resolved first; cap the clock and stay in
        // defeat rather than entering an undefined idle-paused-from-defeat state.
        clocks.idleMs = 0;
      } else {
        callbacks.onIdleLimit(state);
      }
    }
  }
}
