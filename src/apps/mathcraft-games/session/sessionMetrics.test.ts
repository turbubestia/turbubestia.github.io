import { describe, expect, it } from 'vitest';
import type { MathEvent } from '../math/lifecycle';
import { createSessionMetricsState, getSummary, observeEvent } from './sessionMetrics';

function hit(outcome: 'correct' | 'wrong', value: number): MathEvent {
  return { type: 'hit', outcome, value, stepIndex: 0, problemId: 'p-1' };
}

const solved: MathEvent = { type: 'solved', problemId: 'p-1', totalSteps: 1 };

describe('sessionMetrics: observeEvent', () => {
  it('counts correct hits as step attempts, accepted steps, and damage', () => {
    const state = createSessionMetricsState();
    observeEvent(state, hit('correct', 2));
    expect(state.stepAttempts).toBe(1);
    expect(state.acceptedSteps).toBe(1);
    expect(state.totalDamageDealt).toBe(2);
  });

  it('counts wrong hits as step attempts without damage', () => {
    const state = createSessionMetricsState();
    observeEvent(state, hit('wrong', 1));
    expect(state.stepAttempts).toBe(1);
    expect(state.acceptedSteps).toBe(0);
    expect(state.totalDamageDealt).toBe(0);
  });

  it('counts solved events as completed questions', () => {
    const state = createSessionMetricsState();
    observeEvent(state, solved);
    expect(state.questionsCompleted).toBe(1);
  });

  it('accumulates across a mixed event stream', () => {
    const state = createSessionMetricsState();
    observeEvent(state, hit('wrong', 1));
    observeEvent(state, hit('correct', 1));
    observeEvent(state, solved);
    expect(state.stepAttempts).toBe(2);
    expect(state.acceptedSteps).toBe(1);
    expect(state.totalDamageDealt).toBe(1);
    expect(state.questionsCompleted).toBe(1);
  });
});

describe('sessionMetrics: getSummary', () => {
  it('reports zero accuracy when no steps were attempted', () => {
    const state = createSessionMetricsState();
    const summary = getSummary(state, 0);
    expect(summary.stepAccuracy).toBe(0);
    expect(summary.questionsAttempted).toBe(0);
  });

  it('computes step accuracy as accepted steps over attempts', () => {
    const state = createSessionMetricsState();
    observeEvent(state, hit('wrong', 1));
    observeEvent(state, hit('wrong', 1));
    observeEvent(state, hit('correct', 1));
    const summary = getSummary(state, 60_000);
    expect(summary.stepAttempts).toBe(3);
    expect(summary.acceptedSteps).toBe(1);
    expect(summary.stepAccuracy).toBeCloseTo(1 / 3);
    expect(summary.totalActiveTimeMs).toBe(60_000);
  });

  it('carries the coordinator-tracked counters through to the summary', () => {
    const state = createSessionMetricsState();
    state.questionsAttempted = 5;
    state.bossesDefeated = 1;
    state.equipmentEarned = 2;
    const summary = getSummary(state, 30_000);
    expect(summary.questionsAttempted).toBe(5);
    expect(summary.bossesDefeated).toBe(1);
    expect(summary.equipmentEarned).toBe(2);
  });
});