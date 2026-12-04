// Session coordination layer for Mathcraft Games (Stage 4; decomposed in MO-01).
//
// This module sits above the math and game domains and owns the session state
// machine: setup, pause/idle/defeat transitions, deferred boss triggers, and
// summary assembly. The time-dependent rules live in focused collaborator
// modules under this directory:
// - `sessionClocks.ts`: active-time and keyboard-idle accumulation.
// - `bossScheduler.ts`: checkpoint evaluation, trigger coalescing, boss queue.
// - `rewardScheduler.ts`: interval-remainder cadence, reward queue, presentation.
// - `problemSelector.ts`: enabled-config rotation with duplicate rejection.
// - `sessionMetrics.ts`: summary counters derived from observed events.
//
// Boundary rules (see .issues/math-games-stage-4-session-coordination.plan.analysis.md):
// - It drives the math and game domains only through their public APIs
//   (`generateProblem`, `presentProblem`, `GameRules`) and observes their emitted
//   events/state. It never re-implements damage routing, healing, reward selection,
//   answer validation, or problem generation.
// - All time-dependent behavior flows through an injected/controllable time source.
//   The coordinator never reads wall-clock time; tests advance time deterministically.
// - No persistence: setup choices exist only for the current page session.

import { Subject, Subscription, type Observable } from 'rxjs';
import type { GeneratedProblem, ProblemConfig, RandomSource } from '../math';
import type { MathEvent, ProblemLifecycle, ProblemLifecycleState, SubmissionStatus } from '../math/lifecycle';
import { presentProblem } from '../math/lifecycle';
import { GameRules, type GameState } from '../game/rules';
import { ProgressionRules, type ProgressionState } from '../game/progression';
import type { DisplayStats } from '../game/equipment';
import type { BossHeartInit, BossStartMessage, BossEndMessage } from '../game/bossTypes';
import type { EquipmentCategory } from '../game/equipment';
import {
  advanceClocks,
  IDLE_LIMIT_MS,
  resetIdleClock,
  type IdleClockState,
  type SessionClocks,
} from './sessionClocks';
import {
  clearBossQueue,
  createBossSchedulerState,
  evaluateTriggers,
  generateBossProblems,
  shiftBossQueue,
  type BossSchedulerState,
} from './bossScheduler';
import {
  advanceRewardClock,
  clearRewardQueue,
  createRewardSchedulerState,
  presentDueOffer,
  queuedRewardCount,
  type RewardSchedulerState,
} from './rewardScheduler';
import { createProblemSelectorState, selectProblem, type ProblemSelectorState } from './problemSelector';
import {
  createSessionMetricsState,
  getSummary as buildSummary,
  observeEvent as observeMetricEvent,
  type SessionMetricsState,
  type SessionSummary,
} from './sessionMetrics';

export const SESSION_DURATIONS_MINUTES = [2, 5, 10] as const;
export type SessionDurationMinutes = (typeof SESSION_DURATIONS_MINUTES)[number];

const MINUTE_MS = 60_000;

function durationToMs(minutes: SessionDurationMinutes): number {
  return minutes * MINUTE_MS;
}

/** The setup choices for a session. Held only for the current page session. */
export interface SessionSetup {
  durationMinutes: SessionDurationMinutes;
  enabledConfigs: readonly ProblemConfig[];
}

/**
 * A controllable, monotonic time source expressed in milliseconds. The
 * coordinator reads `now()` to compute elapsed deltas; it never reads the
 * wall clock itself. Tests (and later the React adapter) advance this source
 * deterministically.
 */
export interface SessionTimeSource {
  now(): number;
}

/** A simple manual time source whose clock only moves when told to. */
export class ManualTimeSource implements SessionTimeSource {
  private currentMs = 0;

  now(): number {
    return this.currentMs;
  }

  advance(ms: number): void {
    if (ms > 0) {
      this.currentMs += ms;
    }
  }

  set(ms: number): void {
    this.currentMs = ms;
  }
}

/**
 * A time source backed by the wall clock. Used by adapters (e.g., the React
 * hook) that drive time from a real interval; tests inject ManualTimeSource
 * instead so the coordinator itself never reads wall-clock time.
 */
export class WallClockTimeSource implements SessionTimeSource {
  now(): number {
    return Date.now();
  }
}

/** The session state machine, modeled as an explicit discriminated union. */
export type SessionState =
  | { kind: 'setup' }
  | { kind: 'active' }
  | { kind: 'manual-paused' }
  | { kind: 'idle-paused'; expired: boolean; resumeTarget: 'active' | 'boss-fight' }
  | { kind: 'boss-fight' }
  | { kind: 'defeat'; returnTo: 'active' | 'boss-fight' }
  | { kind: 'summary' };

/** The outcome of a start attempt. */
export type StartResult =
  | { ok: true }
  | { ok: false; reason: 'no-problems-enabled' | 'already-started' };

export interface SubmitOutcome {
  status: SubmissionStatus;
}

export type { SessionSummary };

export interface SessionOptions {
  /** Injectable time source so tests control active time, idle, and checkpoints. */
  timeSource?: SessionTimeSource;
  /** Injectable random source so problem generation is deterministic in tests. */
  random?: RandomSource;
}

/**
 * The observable session snapshot exposed to adapters (e.g., React via
 * useSyncExternalStore). Holds references to existing state, not deep copies,
 * so construction is cheap. Identity changes exactly when observable state
 * changes; no-op calls leave it stable.
 */
export interface SessionSnapshot {
  state: SessionState;
  gameState: GameState;
  /** Reward offer and loadout state owned by the progression domain (MO-05). */
  progressionState: ProgressionState;
  /** Decorative display stats derived once from the progression loadout (MO-09). */
  displayStats: DisplayStats;
  queuedRewardCount: number;
  activeProblem: GeneratedProblem | null;
  activeLifecycleState: ProblemLifecycleState | null;
  remainingBossQueue: readonly GeneratedProblem[];
  hasPendingBoss: boolean;
  isStartable: boolean;
  remainingTimeMs: number;
  isExpired: boolean;
  idleOffersEndSession: boolean;
  /**
   * True once the active problem has been solved and the session is waiting
   * for the explicit advance action before presenting the next work.
   */
  awaitingAdvance: boolean;
  /**
   * Set by the presentation layer once it has finished showing the combat
   * outcome for the current problem; gates the "Next" control.
   */
  combatPresentationComplete: boolean;
  summary: SessionSummary;
}

/**
 * The observable values compared to decide whether a snapshot changed: the
 * coordinator-owned scalars plus the game/lifecycle revision counters (MO-02).
 * Every real mutation path in the game and math domains bumps its revision, so
 * value-level changes (hero health, boss hearts, reward/loadout ids) are all
 * captured without a fingerprint comparison layer.
 */
interface ObservedValues {
  stateKind: SessionState['kind'];
  gameRevision: number;
  progressionRevision: number;
  /** The active lifecycle object itself: a new problem always means a new lifecycle. */
  activeLifecycleRef: ProblemLifecycle | null;
  activeLifecycleRevision: number;
  bossQueueLength: number;
  hasPendingBoss: boolean;
  isStartable: boolean;
  remainingTimeMs: number;
  isExpired: boolean;
  idleOffersEndSession: boolean;
  awaitingAdvance: boolean;
  combatPresentationComplete: boolean;
  questionsAttempted: number;
  questionsCompleted: number;
  stepAttempts: number;
  acceptedSteps: number;
  totalDamageDealt: number;
  bossesDefeated: number;
  equipmentEarned: number;
  queuedRewardCount: number;
}

function sameObservedValues(a: ObservedValues, b: ObservedValues): boolean {
  return (
    a.stateKind === b.stateKind &&
    a.gameRevision === b.gameRevision &&
    a.progressionRevision === b.progressionRevision &&
    a.activeLifecycleRef === b.activeLifecycleRef &&
    a.activeLifecycleRevision === b.activeLifecycleRevision &&
    a.bossQueueLength === b.bossQueueLength &&
    a.hasPendingBoss === b.hasPendingBoss &&
    a.isStartable === b.isStartable &&
    a.remainingTimeMs === b.remainingTimeMs &&
    a.isExpired === b.isExpired &&
    a.idleOffersEndSession === b.idleOffersEndSession &&
    a.awaitingAdvance === b.awaitingAdvance &&
    a.combatPresentationComplete === b.combatPresentationComplete &&
    a.questionsAttempted === b.questionsAttempted &&
    a.questionsCompleted === b.questionsCompleted &&
    a.stepAttempts === b.stepAttempts &&
    a.acceptedSteps === b.acceptedSteps &&
    a.totalDamageDealt === b.totalDamageDealt &&
    a.bossesDefeated === b.bossesDefeated &&
    a.equipmentEarned === b.equipmentEarned &&
    a.queuedRewardCount === b.queuedRewardCount
  );
}

/**
 * The session coordinator. Owns the session state machine and delegates the
 * time-dependent rules to the collaborator modules; drives the math and game
 * domains through their public APIs. Construct one per page session.
 */
export class SessionCoordinator {
  private readonly setup: SessionSetup;
  private readonly durationMs: number;
  private readonly random: RandomSource;
  private readonly timeSource: SessionTimeSource;
  private readonly game = new GameRules();
  private readonly progression = new ProgressionRules();

  private state: SessionState = { kind: 'setup' };
  private lastSyncMs = 0;

  // Collaborator-owned state (the rules live in the collaborator modules).
  private readonly clocks: SessionClocks = { activeTimeMs: 0, idleMs: 0 };
  private readonly bossScheduler: BossSchedulerState;
  private readonly rewardScheduler: RewardSchedulerState = createRewardSchedulerState();
  private readonly problemSelector: ProblemSelectorState = createProblemSelectorState();
  private readonly metrics: SessionMetricsState = createSessionMetricsState();

  // Problem / encounter bookkeeping.
  private activeLifecycle: ProblemLifecycle | null = null;
  /** Subscription to the active lifecycle's event observable (MO-03). */
  private activeEventSubscription: Subscription | null = null;
  /** Subscriptions to each queued boss lifecycle's event observable (MO-03). */
  private readonly bossEventSubscriptions = new Map<ProblemLifecycle, Subscription>();
  private encounterSeq = 0;

  // Presentation-advancement bookkeeping (Stage 6).
  /** True once the active problem is solved and the session awaits the explicit advance action. */
  private isAwaitingAdvance = false;
  /** Set by the presentation layer when it has finished showing the combat outcome. */
  private isCombatPresentationComplete = false;

  // Observation state (framework-independent; consumed by adapters).
  /** State-change notification stream (MO-04); notified on each real change. */
  private readonly stateChanges = new Subject<void>();
  /**
   * The cached snapshot, initialized in the constructor to the initial-state
   * snapshot so the field is never null. Replaced on the first real read or
   * mutation.
   */
  private cachedSnapshot: SessionSnapshot;
  /** The observable values baked into {@link cachedSnapshot}; null when none. */
  private lastObserved: ObservedValues | null = null;

  constructor(setup: SessionSetup, options: SessionOptions = {}) {
    this.setup = setup;
    this.durationMs = durationToMs(setup.durationMinutes);
    this.random = options.random ?? Math.random;
    this.timeSource = options.timeSource ?? new ManualTimeSource();
    this.bossScheduler = createBossSchedulerState();
    this.cachedSnapshot = this.buildSnapshot();
  }

  // ---------------------------------------------------------------------------
  // Read-only accessors for adapters and tests.
  // ---------------------------------------------------------------------------

  get currentState(): SessionState {
    return this.state;
  }

  /** A snapshot of the game domain state (hero, encounter, solved count). */
  get gameState() {
    return this.game.state;
  }

  /** A snapshot of the progression domain state (pending reward offer, loadout). */
  get progressionState() {
    return this.progression.state;
  }

  /** Number of timed reward offers waiting behind the active offer. */
  get queuedRewardCount(): number {
    return queuedRewardCount(this.rewardScheduler);
  }

  /** The problem currently being worked, if any. */
  get activeProblem(): GeneratedProblem | null {
    return this.activeLifecycle?.state.problem ?? null;
  }

  /** The full math lifecycle state for the active problem, if any. */
  get activeLifecycleState() {
    return this.activeLifecycle?.state ?? null;
  }

  /** The problems still queued behind the active boss heart (read-only). */
  get remainingBossQueue(): readonly GeneratedProblem[] {
    return this.bossScheduler.queue.map((lifecycle) => lifecycle.state.problem);
  }

  /** Whether a boss is pending (due but not yet started because a problem is active). */
  get hasPendingBoss(): boolean {
    return this.bossScheduler.pending;
  }

  /** Whether a session can be started from setup (at least one problem enabled). */
  get isStartable(): boolean {
    return this.state.kind === 'setup' && this.setup.enabledConfigs.length > 0;
  }

  /** Remaining session time in milliseconds (clamped at zero). */
  get remainingTimeMs(): number {
    return Math.max(0, this.durationMs - this.clocks.activeTimeMs);
  }

  /** Whether the session timer has expired. */
  get isExpired(): boolean {
    return this.clocks.activeTimeMs >= this.durationMs;
  }

  /** True once the active problem is solved and the session awaits the advance action. */
  get awaitingAdvance(): boolean {
    return this.isAwaitingAdvance;
  }

  /** Whether the presentation layer has finished showing the current combat outcome. */
  get combatPresentationComplete(): boolean {
    return this.isCombatPresentationComplete;
  }

  // ---------------------------------------------------------------------------
  // Observation (framework-independent; consumed by adapters via
  // useSyncExternalStore).
  // ---------------------------------------------------------------------------

  /**
   * The state-change notification stream (MO-04). Emits once per real change,
   * after the cached snapshot has been rebuilt. Backed by a plain Subject, so
   * delivery is synchronous.
   */
  get stateChanges$(): Observable<void> {
    return this.stateChanges.asObservable();
  }

  /** Subscribe to observable state changes; returns an unsubscribe function. */
  subscribe(listener: () => void): () => void {
    const subscription = this.stateChanges.subscribe(listener);
    return () => subscription.unsubscribe();
  }

  /**
   * The current observable snapshot. Identity is stable across no-op calls and
   * changes exactly when observable state changes; listeners are notified on
   * each change.
   */
  getSnapshot(): SessionSnapshot {
    // Pure read: returns the stable cached object. If a mutation ran before
    // any read, checkAndNotify already built the cache and recorded the
    // baseline; otherwise this first read establishes it. Later reads return
    // the same object until a mutation replaces it, so identity is stable
    // across no-op calls.
    if (this.lastObserved === null) {
      this.cachedSnapshot = this.buildSnapshot();
      this.lastObserved = this.currentValues();
    }
    return this.cachedSnapshot;
  }

  /**
   * Called at the end of every public mutation path. When any observable value
   * differs from the last-emitted record, rebuilds the cached snapshot (new
   * identity) and notifies listeners. No-op calls leave identity stable and
   * notify nobody, so they cannot cause re-render storms. Before a baseline
   * exists (no snapshot read yet), it refreshes the cache silently so a
   * mutation before the first read is not lost.
   */
  private checkAndNotify(): void {
    const values = this.currentValues();
    if (this.lastObserved !== null && sameObservedValues(this.lastObserved, values)) {
      return;
    }
    this.cachedSnapshot = this.buildSnapshot();
    this.lastObserved = values;
    this.stateChanges.next();
  }

  /** The observable values that determine snapshot identity. */
  private currentValues(): ObservedValues {
    const lifecycle = this.activeLifecycle;

    return {
      stateKind: this.state.kind,
      gameRevision: this.game.revision,
      progressionRevision: this.progression.revision,
      activeLifecycleRef: lifecycle,
      activeLifecycleRevision: lifecycle === null ? 0 : lifecycle.state.revision,
      bossQueueLength: this.bossScheduler.queue.length,
      hasPendingBoss: this.bossScheduler.pending,
      isStartable: this.isStartable,
      remainingTimeMs: this.remainingTimeMs,
      isExpired: this.isExpired,
      idleOffersEndSession: this.idleOffersEndSession,
      awaitingAdvance: this.isAwaitingAdvance,
      combatPresentationComplete: this.isCombatPresentationComplete,
      questionsAttempted: this.metrics.questionsAttempted,
      questionsCompleted: this.metrics.questionsCompleted,
      stepAttempts: this.metrics.stepAttempts,
      acceptedSteps: this.metrics.acceptedSteps,
      totalDamageDealt: this.metrics.totalDamageDealt,
      bossesDefeated: this.metrics.bossesDefeated,
      equipmentEarned: this.metrics.equipmentEarned,
      queuedRewardCount: this.queuedRewardCount,
    };
  }

  private buildSnapshot(): SessionSnapshot {
    const gameState = this.gameState;
    const progressionState = this.progressionState;
    return {
      state: this.state,
      gameState,
      progressionState,
      // Single derivation path for display stats (MO-09): the snapshot owns it.
      displayStats: this.progression.getDisplayStats(gameState.solvedCount),
      queuedRewardCount: this.queuedRewardCount,
      activeProblem: this.activeProblem,
      activeLifecycleState: this.activeLifecycleState,
      remainingBossQueue: this.remainingBossQueue,
      hasPendingBoss: this.hasPendingBoss,
      isStartable: this.isStartable,
      remainingTimeMs: this.remainingTimeMs,
      isExpired: this.isExpired,
      idleOffersEndSession: this.idleOffersEndSession,
      awaitingAdvance: this.isAwaitingAdvance,
      combatPresentationComplete: this.isCombatPresentationComplete,
      summary: this.getSummary(),
    };
  }

  // ---------------------------------------------------------------------------
  // Time control.
  // ---------------------------------------------------------------------------

  /**
   * Process any elapsed time since the last sync, driving the time-dependent
   * transitions (active-time accumulation, checkpoints/expiration, idle pause).
   * The caller advances the injected time source first; this is the single
   * deterministic time-control entry point for tests and adapters.
   */
  tick(): void {
    this.syncClocks();
    this.checkAndNotify();
  }

  private syncClocks(): void {
    const now = this.timeSource.now();
    const delta = now - this.lastSyncMs;
    this.lastSyncMs = now;
    if (delta > 0) {
      this.advanceTime(delta);
    }
  }

  /** Advance all session clocks by `ms`, respecting which states accumulate time. */
  private advanceTime(ms: number): void {
    if (this.state.kind === 'setup' || this.state.kind === 'summary') {
      return;
    }

    // The reward clock runs in every non-paused state (including boss fights and
    // the defeat decision). While active, a single delta never accrues reward
    // time beyond the idle boundary: a delayed sync must not bank rewards past
    // the point where the student would be idle.
    const rewardClockAdvances = this.state.kind !== 'manual-paused' && this.state.kind !== 'idle-paused';
    if (rewardClockAdvances) {
      const rewardMs = this.state.kind === 'active' ? Math.min(ms, IDLE_LIMIT_MS - this.clocks.idleMs) : ms;
      advanceRewardClock(
        this.rewardScheduler,
        rewardMs,
        this.clocks.activeTimeMs,
        this.durationMs,
        this.bossScheduler.isSessionEnding,
        this.isAwaitingAdvance,
        this.progression,
      );
    }

    // Active-time and idle-clock rules (sessionClocks collaborator). The reward
    // overlay pauses the idle clock while a pending offer is visible.
    const rewardOverlayVisible =
      (this.state.kind === 'active' || this.state.kind === 'boss-fight') && this.progression.state.pendingReward !== null;
    advanceClocks(this.clocks, ms, this.state.kind, rewardOverlayVisible, {
      onActiveTimeAdvanced: () => {
        this.evaluateTriggers();
      },
      onIdleLimit: (idleState) => {
        this.enterIdlePaused(idleState);
      },
    });

    if (rewardClockAdvances && this.isAwaitingAdvance) {
      this.presentDueReward();
    }
  }

  // ---------------------------------------------------------------------------
  // Setup / start.
  // ---------------------------------------------------------------------------

  /** Attempt to start the session. Refuses when no problem type is enabled. */
  start(): StartResult {
    this.syncClocks();
    if (this.state.kind !== 'setup') {
      return { ok: false, reason: 'already-started' };
    }
    if (this.setup.enabledConfigs.length === 0) {
      return { ok: false, reason: 'no-problems-enabled' };
    }

    const problem = this.generateProblemFromConfigs();
    if (problem === null) {
      return { ok: false, reason: 'no-problems-enabled' };
    }

    this.presentRegular(problem);
    resetIdleClock(this.clocks);
    this.state = { kind: 'active' };
    this.checkAndNotify();
    return { ok: true };
  }

  // ---------------------------------------------------------------------------
  // Student input.
  // ---------------------------------------------------------------------------

  /**
   * Report any keyboard keypress. Resets the one-minute idle interval, including
   * while a modal is open. Mouse input never calls this.
   */
  noteKeyInput(): void {
    this.syncClocks();
    resetIdleClock(this.clocks);
    this.checkAndNotify();
  }

  /** Submit an answer for the active problem. Solving stops at awaiting-advance. */
  submitAnswer(answer: number | string): SubmitOutcome {
    const outcome = this.submitAnswerInternal(answer);
    this.checkAndNotify();
    return outcome;
  }

  private submitAnswerInternal(answer: number | string): SubmitOutcome {
    this.syncClocks();
    if (this.state.kind !== 'active' && this.state.kind !== 'boss-fight') {
      return { status: 'ignored' };
    }
    const lifecycle = this.activeLifecycle;
    if (lifecycle === null) {
      return { status: 'ignored' };
    }

    // Entering an answer is keyboard input; reset the idle interval.
    resetIdleClock(this.clocks);

    // Events are delivered synchronously through the lifecycle's event
    // observable (subscribed in observeLifecycle), so defeat/awaiting-advance
    // logic below still runs within submitAnswer.
    const result = lifecycle.submitAnswer(answer);

    // Defeat is decorative: it changes no problem/boss state, only the decision.
    if (this.game.state.hero.defeated && (this.state.kind === 'active' || this.state.kind === 'boss-fight')) {
      this.enterDefeat();
      return { status: result.status };
    }

    // Solving does not advance the session; it waits for the explicit advance
    // action so the presentation layer can show the combat outcome first.
    if (result.status === 'solved') {
      this.isAwaitingAdvance = true;
    }

    return { status: result.status };
  }

  /**
   * Advance the session after the active problem has been solved. No-op unless
   * the session is awaiting advancement, so it cannot skip or double-advance.
   */
  advance(): void {
    this.advanceInternal();
    this.checkAndNotify();
  }

  private advanceInternal(): void {
    this.syncClocks();
    if (!this.isAwaitingAdvance) {
      return;
    }
    this.isAwaitingAdvance = false;
    this.game.advanceEncounter();
    this.onProblemSolved();
  }

  /**
   * Mark the combat presentation for the current problem as complete, enabling
   * the "Next" control. No-op when there is no active problem to present.
   */
  markCombatPresentationComplete(): void {
    if (this.activeLifecycle === null) {
      return;
    }
    this.isCombatPresentationComplete = true;
    this.checkAndNotify();
  }

  // ---------------------------------------------------------------------------
  // Pause / resume / idle.
  // ---------------------------------------------------------------------------

  /** Manually pause an active session, preserving the active problem and work. */
  pause(): void {
    this.pauseInternal();
    this.checkAndNotify();
  }

  private pauseInternal(): void {
    this.syncClocks();
    if (this.state.kind !== 'active') {
      return;
    }
    this.state = { kind: 'manual-paused' };
  }

  /**
   * Resume play from a manual pause or the "Still There" idle pause. This is the
   * "Continue"/resume control. It preserves the active problem, accepted work, and
   * any pending boss trigger.
   */
  resume(): void {
    this.resumeInternal();
    this.checkAndNotify();
  }

  private resumeInternal(): void {
    this.syncClocks();
    if (this.state.kind === 'manual-paused') {
      this.state = { kind: 'active' };
      resetIdleClock(this.clocks);
    } else if (this.state.kind === 'idle-paused') {
      const target = this.state.resumeTarget;
      this.state = target === 'boss-fight' ? { kind: 'boss-fight' } : { kind: 'active' };
      resetIdleClock(this.clocks);
    }
  }

  /**
   * Whether the current "Still There" (idle-paused) state should offer an
   * "End Session" control in addition to resume. True only after expiration.
   */
  get idleOffersEndSession(): boolean {
    return this.state.kind === 'idle-paused' && this.state.expired;
  }

  private enterIdlePaused(idleState: IdleClockState): void {
    const resumeTarget = idleState === 'boss-fight' ? 'boss-fight' : 'active';
    const expired = this.clocks.activeTimeMs >= this.durationMs;
    resetIdleClock(this.clocks);
    this.state = { kind: 'idle-paused', expired, resumeTarget };
  }

  // ---------------------------------------------------------------------------
  // Defeat / respawn.
  // ---------------------------------------------------------------------------

  private enterDefeat(): void {
    const returnTo = this.state.kind === 'boss-fight' ? 'boss-fight' : 'active';
    this.state = { kind: 'defeat', returnTo };
  }

  /** Respawn the hero, delegating to the game domain. Preserves all session state. */
  respawn(): void {
    this.respawnInternal();
    this.checkAndNotify();
  }

  private respawnInternal(): void {
    this.syncClocks();
    if (this.state.kind !== 'defeat') {
      return;
    }
    const returnTo = this.state.returnTo;
    this.game.respawn();
    this.state = returnTo === 'boss-fight' ? { kind: 'boss-fight' } : { kind: 'active' };
    this.isCombatPresentationComplete = false;
    resetIdleClock(this.clocks);
  }

  // ---------------------------------------------------------------------------
  // Rewards / equipment.
  // ---------------------------------------------------------------------------

  /**
   * Equip the offered item for a category, delegating to the progression domain.
   * The timed reward cadence is owned by the reward scheduler collaborator and
   * continues during boss fights. Returns true when an item was equipped.
   */
  equip(category: EquipmentCategory): boolean {
    const equipped = this.equipInternal(category);
    this.checkAndNotify();
    return equipped;
  }

  private equipInternal(category: EquipmentCategory): boolean {
    this.syncClocks();
    const item = this.progression.equipItem(category);
    if (item !== null) {
      this.metrics.equipmentEarned += 1;
      resetIdleClock(this.clocks);
      this.presentDueReward();
      return true;
    }
    return false;
  }

  /** Skip the active offer without changing loadout or equipment metrics. */
  skipReward(): boolean {
    this.syncClocks();
    const skipped = this.progression.skipReward();
    if (skipped) {
      resetIdleClock(this.clocks);
      this.presentDueReward();
    }
    this.checkAndNotify();
    return skipped;
  }

  private presentDueReward(): void {
    presentDueOffer(this.rewardScheduler, this.progression);
  }

  // ---------------------------------------------------------------------------
  // Ending the session.
  // ---------------------------------------------------------------------------

  /**
   * End the session early (or via the post-expiration "End Session" choice).
   * Stops play and produces the summary, skipping any pending/session-ending boss.
   */
  endSession(): void {
    this.endSessionPublic();
    this.checkAndNotify();
  }

  private endSessionPublic(): void {
    this.syncClocks();
    if (this.state.kind === 'summary' || this.state.kind === 'setup') {
      return;
    }
    this.endSessionInternal();
  }

  private endSessionInternal(): void {
    this.disposeAllEventSubscriptions();
    this.activeLifecycle = null;
    clearBossQueue(this.bossScheduler);
    clearRewardQueue(this.rewardScheduler);
    this.progression.skipReward();
    this.state = { kind: 'summary' };
  }

  /** Assemble the summary from tracked counters and read-only domain state. */
  getSummary(): SessionSummary {
    return buildSummary(this.metrics, this.clocks.activeTimeMs);
  }

  // ---------------------------------------------------------------------------
  // Problem generation and presentation (delegates to the math domain).
  // ---------------------------------------------------------------------------

  private nextEncounterId(prefix: string): string {
    this.encounterSeq += 1;
    return `${prefix}-${this.encounterSeq}`;
  }

  /** Generate a problem from the enabled configs (problemSelector collaborator). */
  private generateProblemFromConfigs(): GeneratedProblem | null {
    return selectProblem(this.problemSelector, this.setup.enabledConfigs, this.random);
  }

  /** Present a regular problem and start its enemy encounter in the game domain. */
  private presentRegular(problem: GeneratedProblem): void {
    const lifecycle = presentProblem(problem, { random: this.random });
    this.observeLifecycle(lifecycle);
    this.activeLifecycle = lifecycle;
    this.metrics.questionsAttempted += 1;
    this.isCombatPresentationComplete = false;
    const id = this.nextEncounterId('reg');
    this.game.startEncounter(id, lifecycle.state.correctHitBudget);
  }

  // ---------------------------------------------------------------------------
  // Boss scheduling, queue, and progression (bossScheduler collaborator).
  // ---------------------------------------------------------------------------

  /** Mark checkpoints/expiration that have become due as boss triggers. */
  private evaluateTriggers(): void {
    evaluateTriggers(this.bossScheduler, this.clocks.activeTimeMs, this.durationMs);
  }

  /** Begin a boss fight: queue three problems and emit `boss_start`. */
  private startBoss(): void {
    // Setup feasibility guarantees generation always succeeds (MO-11 revised),
    // so no null-shortfall handling is needed here.
    const lifecycles = generateBossProblems(() => {
      const problem = this.generateProblemFromConfigs();
      if (problem === null) {
        throw new Error('Boss problem generation failed under a feasible configuration.');
      }
      return problem;
    }).map((problem) => presentProblem(problem, { random: this.random }));
    const hearts: BossHeartInit[] = lifecycles.map((lifecycle) => ({
      problemId: this.nextEncounterId('boss-heart'),
      health: lifecycle.state.correctHitBudget,
    }));

    const bossStart: BossStartMessage = { type: 'boss_start', queuedProblems: lifecycles.length, hearts };
    this.game.applyEvent(bossStart);

    // Replace any prior lifecycle subscriptions before observing the new ones.
    this.disposeAllEventSubscriptions();
    this.activeLifecycle = lifecycles[0] ?? null;
    if (this.activeLifecycle !== null) {
      this.observeLifecycle(this.activeLifecycle);
      this.metrics.questionsAttempted += 1;
    }
    this.bossScheduler.queue = lifecycles.slice(1);
    for (const queued of this.bossScheduler.queue) {
      this.observeQueuedLifecycle(queued);
    }
    this.bossScheduler.pending = false;
    this.isCombatPresentationComplete = false;
    resetIdleClock(this.clocks);
    this.state = { kind: 'boss-fight' };
  }

  /** Advance the boss fight after the active boss problem is solved. */
  private advanceBoss(): void {
    const encounter = this.game.state.encounter;
    if (encounter.kind === 'boss') {
      const next = shiftBossQueue(this.bossScheduler);
      if (next !== null) {
        // The old active lifecycle is done; dispose its subscription before
        // observing the next queued problem.
        this.disposeActiveEventSubscription();
        this.activeLifecycle = next;
        this.metrics.questionsAttempted += 1;
        this.isCombatPresentationComplete = false;
      } else {
        this.finishBoss();
      }
    } else {
      this.finishBoss();
    }
  }

  /** Conclude a boss fight: emit `boss_end`, count the defeat, and continue. */
  private finishBoss(): void {
    const bossEnd: BossEndMessage = { type: 'boss_end' };
    this.game.applyEvent(bossEnd);
    this.metrics.bossesDefeated += 1;
    const wasSessionEnding = this.bossScheduler.isSessionEnding;
    this.bossScheduler.isSessionEnding = false;
    this.disposeAllEventSubscriptions();
    this.bossScheduler.queue = [];
    this.activeLifecycle = null;

    if (wasSessionEnding) {
      this.endSessionInternal();
      return;
    }

    const problem = this.generateProblemFromConfigs();
    if (problem !== null) {
      this.presentRegular(problem);
      this.state = { kind: 'active' };
    } else {
      this.endSessionInternal();
    }
  }

  // ---------------------------------------------------------------------------
  // Event observation and problem progression.
  // ---------------------------------------------------------------------------

  /**
   * Subscribe to a lifecycle's event observable (MO-03). The Subject-backed
   * stream delivers each event synchronously and exactly once, in order (a
   * final correct hit followed by `solved`), so metrics and game application
   * see the full stream without any array re-scan.
   */
  private observeLifecycle(lifecycle: ProblemLifecycle): void {
    this.disposeActiveEventSubscription();
    this.activeEventSubscription = lifecycle.events$.subscribe((event) => {
      this.game.applyEvent(event);
      this.observeEvent(event);
    });
  }

  /** Subscribe to a queued boss lifecycle's event observable (MO-03). */
  private observeQueuedLifecycle(lifecycle: ProblemLifecycle): void {
    const subscription = lifecycle.events$.subscribe((event) => {
      this.game.applyEvent(event);
      this.observeEvent(event);
    });
    this.bossEventSubscriptions.set(lifecycle, subscription);
  }

  /** Dispose the active lifecycle's event subscription, if any. */
  private disposeActiveEventSubscription(): void {
    this.activeEventSubscription?.unsubscribe();
    this.activeEventSubscription = null;
  }

  /** Dispose every live lifecycle event subscription (session end / replacement). */
  private disposeAllEventSubscriptions(): void {
    this.disposeActiveEventSubscription();
    for (const subscription of this.bossEventSubscriptions.values()) {
      subscription.unsubscribe();
    }
    this.bossEventSubscriptions.clear();
  }

  /**
   * Test seam: whether any lifecycle event subscription is still live. Used by
   * the subscription-disposal tests to assert no leaks after replacement or
   * session end (MO-03).
   */
  hasLiveEventSubscriptions(): boolean {
    return this.activeEventSubscription !== null || this.bossEventSubscriptions.size > 0;
  }

  /** Derive summary metrics from an observed math event (sessionMetrics collaborator). */
  private observeEvent(event: MathEvent): void {
    const wasSolved = event.type === 'solved';
    observeMetricEvent(this.metrics, event);
    if (wasSolved) {
      this.presentDueReward();
    }
  }

  /** Advance the session after the active problem is solved correctly. */
  private onProblemSolved(): void {
    if (this.state.kind === 'boss-fight') {
      this.advanceBoss();
      return;
    }

    // Regular problem solved: start a pending boss, or present the next problem.
    if (this.bossScheduler.pending) {
      this.startBoss();
      return;
    }

    const problem = this.generateProblemFromConfigs();
    if (problem !== null) {
      this.presentRegular(problem);
    } else {
      this.endSessionInternal();
    }
  }
}

/** Create a session coordinator for the given setup. */
export function createSession(setup: SessionSetup, options: SessionOptions = {}): SessionCoordinator {
  return new SessionCoordinator(setup, options);
}
