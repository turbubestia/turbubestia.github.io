import { Subject, type Observable } from 'rxjs';
import type { GeneratedProblem, MathStep, RandomSource, RenderSnapshot } from './common';
import { randomIntInclusive } from './common';
import { projectSnapshot } from './columnProjection';
import { getCorrectHitBudget, getHitValue } from './tuning';

export type HitOutcome = 'correct' | 'wrong';
export type SubmissionStatus = 'accepted' | 'wrong' | 'invalid' | 'solved' | 'ignored';

export interface MathHitEvent {
  type: 'hit';
  outcome: HitOutcome;
  value: number;
  stepIndex: number;
  problemId: string;
}

export interface MathSolvedEvent {
  type: 'solved';
  problemId: string;
  totalSteps: number;
}

export type MathEvent = MathHitEvent | MathSolvedEvent;

export interface LifecycleSubmitResult {
  status: SubmissionStatus;
  event: MathEvent | null;
  stepIndex: number;
  totalSteps: number;
}

export interface ProblemLifecycleState {
  problem: GeneratedProblem;
  attempted: boolean;
  /** Projected lazily from the step model at the current cursor position. */
  snapshot: RenderSnapshot;
  totalSteps: number;
  events: MathEvent[];
  correctHitBudget: number;
  /** Monotonically increasing counter, bumped only on real state changes (MO-02). */
  revision: number;
  /** True once the final step has been answered correctly (MO-10). */
  solved: boolean;
}

export interface ProblemLifecycle {
  readonly state: ProblemLifecycleState;
  /**
   * The lifecycle's event stream (MO-03). Backed by a plain Subject, so each
   * emitted event is delivered synchronously and exactly once, in order.
   */
  readonly events$: Observable<MathEvent>;
  submitAnswer: (answer: number | string) => LifecycleSubmitResult;
}

// Problem IDs are built from an injected random source (MO-07) so tests can
// make them deterministic; production injects the coordinator's random source.
const ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const ID_LENGTH = 8;

function createProblemId(random: RandomSource): string {
  let id = 'problem-';
  for (let i = 0; i < ID_LENGTH; i += 1) {
    id += ID_ALPHABET[randomIntInclusive(0, ID_ALPHABET.length - 1, random)];
  }
  return id;
}

function isValidIntegerSubmission(value: number | string): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

function isNumericString(value: string): boolean {
  return value.trim() !== '' && /^-?\d+$/.test(value.trim());
}

/** Options for lifecycle creation. `random` feeds the deterministic problem ID (MO-07). */
export interface ProblemLifecycleOptions {
  random?: RandomSource;
}

export function presentProblem(problem: GeneratedProblem, options: ProblemLifecycleOptions = {}): ProblemLifecycle {
  return createProblemLifecycle(problem, options);
}

export function createProblemLifecycle(
  problem: GeneratedProblem,
  options: ProblemLifecycleOptions = {},
): ProblemLifecycle {
  const steps: readonly MathStep[] = problem.model.steps;
  const totalSteps = steps.length;
  const eventList: MathEvent[] = [];
  // Plain Subject: emissions are delivered synchronously to subscribers, in
  // order, exactly once (MO-03).
  const eventsSubject = new Subject<MathEvent>();
  // Progression is a cursor over the presentation-free step model. The active
  // snapshot is projected once per cursor position and kept until the cursor
  // moves: wrong/invalid submissions never advance the cursor, so the public
  // snapshot keeps its identity across them (matching the stored-list behavior
  // this replaces). Projection purity means re-projecting could only produce an
  // equal object, never a desynced one.
  let activeStepIndex = 0;
  let currentSnapshot: RenderSnapshot = projectSnapshot(problem, 0);
  const reproject = (): void => {
    currentSnapshot = projectSnapshot(problem, activeStepIndex);
  };
  // Problem identity is injected (MO-07): the coordinator always supplies a
  // random source. The fallback keeps standalone/test callers working.
  const problemKey = createProblemId(options.random ?? Math.random);

  const state: ProblemLifecycleState = {
    problem,
    attempted: true,
    snapshot: currentSnapshot,
    totalSteps,
    events: eventList,
    correctHitBudget: getCorrectHitBudget(steps),
    revision: 0,
    solved: false,
  };

  const emitHit = (outcome: HitOutcome, step: MathStep, stepIndex: number): MathHitEvent => {
    const hit: MathHitEvent = {
      type: 'hit',
      outcome,
      // Hit values key off the STEP's operation class — phase-B addition steps
      // inside multiplication problems deal 1, not 2 (balance trap, Analysis §3).
      value: getHitValue(step.operation, outcome),
      stepIndex,
      problemId: problemKey,
    };
    eventList.push(hit);
    state.events = eventList;
    eventsSubject.next(hit);
    return hit;
  };

  const emitSolved = (): MathSolvedEvent => {
    const solvedEvent: MathSolvedEvent = {
      type: 'solved',
      problemId: problemKey,
      totalSteps,
    };
    eventList.push(solvedEvent);
    state.events = eventList;
    eventsSubject.next(solvedEvent);
    return solvedEvent;
  };

  // Syncs the public state with the internal event list and projected snapshot.
  const updateState = () => {
    state.snapshot = currentSnapshot;
    state.events = [...eventList];
  };

  // Called only on real state changes (a submission that emits an event);
  // invalid/ignored submissions never reach it, so the revision stays stable.
  const bumpRevision = () => {
    state.revision += 1;
  };

  const lifecycle: ProblemLifecycle = {
    get state() {
      return {
        ...state,
        events: [...state.events],
      };
    },
    events$: eventsSubject.asObservable(),
    submitAnswer(answer: number | string): LifecycleSubmitResult {
      if (activeStepIndex >= totalSteps) {
        return { status: 'ignored', event: null, stepIndex: activeStepIndex, totalSteps };
      }
      const step = steps[activeStepIndex];
      const submittedStepIndex = activeStepIndex;

      const normalized: number | null = typeof answer === 'string'
        ? (isNumericString(answer) ? Number(answer) : null)
        : typeof answer === 'number'
          ? answer
          : null;
      if (normalized === null || !isValidIntegerSubmission(normalized)) {
        return { status: 'invalid', event: null, stepIndex: activeStepIndex, totalSteps };
      }

      if (normalized !== step.expected) {
        emitHit('wrong', step, submittedStepIndex);
        updateState();
        bumpRevision();
        return {
          status: 'wrong',
          event: eventList[eventList.length - 1] ?? null,
          stepIndex: submittedStepIndex,
          totalSteps,
        };
      }

      const hitEvent = emitHit('correct', step, submittedStepIndex);
      if (activeStepIndex < totalSteps - 1) {
        activeStepIndex += 1;
        reproject();
        updateState();
        bumpRevision();
        return {
          status: 'accepted',
          event: hitEvent,
          stepIndex: activeStepIndex,
          totalSteps,
        };
      }

      activeStepIndex += 1;
      reproject();
      const solvedEvent = emitSolved();
      state.solved = true;
      updateState();
      bumpRevision();
      return {
        status: 'solved',
        event: solvedEvent,
        stepIndex: submittedStepIndex,
        totalSteps,
      };
    },
  };

  updateState();
  return lifecycle;
}