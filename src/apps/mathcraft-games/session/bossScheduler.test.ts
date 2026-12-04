import { describe, expect, it } from 'vitest';
import type { GeneratedProblem } from '../math';
import {
  BOSS_CHECKPOINT_MS,
  BOSS_QUEUE_SIZE,
  clearBossQueue,
  createBossSchedulerState,
  evaluateTriggers,
  generateBossProblems,
  markBossDue,
  shiftBossQueue,
} from './bossScheduler';

const DURATION_MS = 10 * 60_000;

function makeProblem(left: number): GeneratedProblem {
  return { operation: 'addition', left, right: 1, result: left + 1, snapshots: [] };
}

describe('bossScheduler: checkpoint evaluation', () => {
  it('marks a boss due at each five-minute checkpoint', () => {
    const state = createBossSchedulerState();
    evaluateTriggers(state, BOSS_CHECKPOINT_MS - 1, DURATION_MS);
    expect(state.pending).toBe(false);

    evaluateTriggers(state, BOSS_CHECKPOINT_MS, DURATION_MS);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(false);

    // The first checkpoint fired once; the next one is at 10 minutes.
    evaluateTriggers(state, BOSS_CHECKPOINT_MS + 1_000, DURATION_MS);
    expect(state.nextCheckpointMs).toBe(2 * BOSS_CHECKPOINT_MS);
  });

  it('marks a session-ending boss when active time reaches the duration', () => {
    const state = createBossSchedulerState();
    evaluateTriggers(state, DURATION_MS, DURATION_MS);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(true);
  });

  it('coalesces a checkpoint coinciding with expiration into one session-ending boss', () => {
    const fiveMinuteDuration = 5 * 60_000;
    const state = createBossSchedulerState();
    evaluateTriggers(state, fiveMinuteDuration, fiveMinuteDuration);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(true);
    // The checkpoint loop never fires at/after expiration; only the ending trigger.
    expect(state.nextCheckpointMs).toBe(BOSS_CHECKPOINT_MS);
  });

  it('upgrades a pending boss to session-ending when expiration fires later', () => {
    const state = createBossSchedulerState();
    evaluateTriggers(state, BOSS_CHECKPOINT_MS, DURATION_MS);
    expect(state.isSessionEnding).toBe(false);
    evaluateTriggers(state, DURATION_MS, DURATION_MS);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(true);
  });

  it('does not re-trigger while a boss is already pending', () => {
    const state = createBossSchedulerState();
    markBossDue(state, false);
    evaluateTriggers(state, DURATION_MS, DURATION_MS);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(true);
  });
});

describe('bossScheduler: trigger coalescing', () => {
  it('keeps a single pending boss when triggers overlap', () => {
    const state = createBossSchedulerState();
    markBossDue(state, false);
    markBossDue(state, false);
    expect(state.pending).toBe(true);
    expect(state.isSessionEnding).toBe(false);
  });

  it('markBossDue upgrades the session-ending flag on a pending boss', () => {
    const state = createBossSchedulerState();
    markBossDue(state, false);
    markBossDue(state, true);
    expect(state.isSessionEnding).toBe(true);
  });
});

describe('bossScheduler: problem queue', () => {
  it('generates exactly three boss problems from the injected generator', () => {
    let next = 0;
    const problems = generateBossProblems(() => makeProblem(next++));
    expect(problems).toHaveLength(BOSS_QUEUE_SIZE);
    expect(problems.map((problem) => problem.left)).toEqual([0, 1, 2]);
  });

  it('always produces exactly three problems (no shortfall path)', () => {
    // Setup feasibility guarantees generation always succeeds (MO-11 revised).
    const problems = generateBossProblems(() => makeProblem(0));
    expect(problems).toHaveLength(BOSS_QUEUE_SIZE);
  });

  it('shifts queued problems in order and reports empty when drained', () => {
    const state = createBossSchedulerState();
    const lifecycle = { state: { problem: makeProblem(5) } } as never;
    state.queue = [lifecycle];
    expect(shiftBossQueue(state)).toBe(lifecycle);
    expect(shiftBossQueue(state)).toBeNull();
  });

  it('clearBossQueue drains the queue and resets pending flags', () => {
    const state = createBossSchedulerState();
    markBossDue(state, true);
    state.queue = [{ state: { problem: makeProblem(1) } } as never];
    clearBossQueue(state);
    expect(state.pending).toBe(false);
    expect(state.isSessionEnding).toBe(false);
    expect(state.queue).toHaveLength(0);
  });
});
