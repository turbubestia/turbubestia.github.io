import { describe, expect, it } from 'vitest';
import { advanceClocks, IDLE_LIMIT_MS, resetIdleClock, type SessionClocks } from './sessionClocks';

function makeClocks(): SessionClocks {
  return { activeTimeMs: 0, idleMs: 0 };
}

interface CallbackLog {
  activeAdvances: number;
  idleLimits: string[];
}

function makeCallbacks(log: CallbackLog) {
  return {
    onActiveTimeAdvanced(): void {
      log.activeAdvances += 1;
    },
    onIdleLimit(state: 'active' | 'boss-fight' | 'defeat'): void {
      log.idleLimits.push(state);
    },
  };
}

describe('sessionClocks: active-time accumulation', () => {
  it('accumulates active time while active and reports the advance', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, 30_000, 'active', false, makeCallbacks(log));
    expect(clocks.activeTimeMs).toBe(30_000);
    expect(log.activeAdvances).toBe(1);
  });

  it('accumulates active time during the defeat decision', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, 30_000, 'defeat', false, makeCallbacks(log));
    expect(clocks.activeTimeMs).toBe(30_000);
    expect(log.activeAdvances).toBe(1);
  });

  it.each(['manual-paused', 'idle-paused', 'boss-fight'] as const)('excludes active time during %s', (state) => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, 30_000, state, false, makeCallbacks(log));
    expect(clocks.activeTimeMs).toBe(0);
    expect(log.activeAdvances).toBe(0);
  });

  it.each(['setup', 'summary'] as const)('ignores all time in %s', (state) => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, 30_000, state, false, makeCallbacks(log));
    expect(clocks.activeTimeMs).toBe(0);
    expect(clocks.idleMs).toBe(0);
    expect(log.activeAdvances).toBe(0);
    expect(log.idleLimits).toHaveLength(0);
  });
});

describe('sessionClocks: idle detection', () => {
  it('runs the idle clock during active play and fires at the one-minute limit', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, IDLE_LIMIT_MS - 1_000, 'active', false, makeCallbacks(log));
    expect(clocks.idleMs).toBe(IDLE_LIMIT_MS - 1_000);
    expect(log.idleLimits).toHaveLength(0);

    advanceClocks(clocks, 1_000, 'active', false, makeCallbacks(log));
    expect(log.idleLimits).toEqual(['active']);
  });

  it('runs the idle clock during a boss fight and reports the boss-fight state', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, IDLE_LIMIT_MS, 'boss-fight', false, makeCallbacks(log));
    expect(log.idleLimits).toEqual(['boss-fight']);
  });

  it('caps the idle clock at zero during defeat instead of firing an idle limit', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, IDLE_LIMIT_MS, 'defeat', false, makeCallbacks(log));
    expect(clocks.idleMs).toBe(0);
    expect(log.idleLimits).toHaveLength(0);
  });

  it('does not run the idle clock while a reward overlay is visible', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, IDLE_LIMIT_MS * 2, 'active', true, makeCallbacks(log));
    expect(clocks.idleMs).toBe(0);
    expect(log.idleLimits).toHaveLength(0);
  });

  it('does not run the idle clock during manual or idle pauses', () => {
    const clocks = makeClocks();
    const log: CallbackLog = { activeAdvances: 0, idleLimits: [] };
    advanceClocks(clocks, IDLE_LIMIT_MS * 2, 'manual-paused', false, makeCallbacks(log));
    advanceClocks(clocks, IDLE_LIMIT_MS * 2, 'idle-paused', false, makeCallbacks(log));
    expect(clocks.idleMs).toBe(0);
    expect(log.idleLimits).toHaveLength(0);
  });

  it('resetIdleClock clears accumulated idle time', () => {
    const clocks = makeClocks();
    clocks.idleMs = IDLE_LIMIT_MS - 1_000;
    resetIdleClock(clocks);
    expect(clocks.idleMs).toBe(0);
  });
});