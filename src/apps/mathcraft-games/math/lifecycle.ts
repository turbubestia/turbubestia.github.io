import { Subject, type Observable } from 'rxjs';
import type { ArithmeticStepSnapshot, GeneratedProblem, RandomSource } from './common';
import { randomIntInclusive } from './common';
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
  snapshot: ArithmeticStepSnapshot;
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
  const snapshots = problem.snapshots;
  const eventList: MathEvent[] = [];
  // Plain Subject: emissions are delivered synchronously to subscribers, in
  // order, exactly once (MO-03).
  const eventsSubject = new Subject<MathEvent>();
  let activeStepIndex = 0;
  // Problem identity is injected (MO-07): the coordinator always supplies a
  // random source. The fallback keeps standalone/test callers working.
  const problemKey = createProblemId(options.random ?? Math.random);
  const currentSnapshot = (): ArithmeticStepSnapshot => snapshots[activeStepIndex];

  const state: ProblemLifecycleState = {
    problem,
    attempted: true,
    snapshot: snapshots[0],
    totalSteps: snapshots.length - 1,
    events: eventList,
    correctHitBudget: getCorrectHitBudget(snapshots),
    revision: 0,
    solved: false,
  };

  const emitHit = (outcome: HitOutcome, snapshot: ArithmeticStepSnapshot): MathHitEvent => {
    const hit: MathHitEvent = {
      type: 'hit',
      outcome,
      value: getHitValue(snapshot.stepOperation ?? 'addition', outcome),
      stepIndex: snapshot.stepIndex ?? activeStepIndex,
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
      totalSteps: snapshots.length - 1,
    };
    eventList.push(solvedEvent);
    state.events = eventList;
    eventsSubject.next(solvedEvent);
    return solvedEvent;
  };

  // Syncs the public state with the internal event list and step cursor.
  const updateState = () => {
    state.snapshot = currentSnapshot();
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
      const snapshot = currentSnapshot();
      if (snapshot.expected === null || snapshot.stepIndex === null || snapshot.stepOperation === null) {
        return { status: 'ignored', event: null, stepIndex: activeStepIndex, totalSteps: snapshots.length - 1 };
      }
      const submittedStepIndex = snapshot.stepIndex;

      const normalized: number | null = typeof answer === 'string'
        ? (isNumericString(answer) ? Number(answer) : null)
        : typeof answer === 'number'
          ? answer
          : null;
      if (normalized === null || !isValidIntegerSubmission(normalized)) {
        return { status: 'invalid', event: null, stepIndex: activeStepIndex, totalSteps: snapshots.length - 1 };
      }

      if (normalized !== snapshot.expected) {
        emitHit('wrong', snapshot);
        updateState();
        bumpRevision();
        return {
          status: 'wrong',
          event: eventList[eventList.length - 1] ?? null,
          stepIndex: submittedStepIndex,
          totalSteps: snapshots.length - 1,
        };
      }

      const hitEvent = emitHit('correct', snapshot);
      if (activeStepIndex < snapshots.length - 2) {
        activeStepIndex += 1;
        updateState();
        bumpRevision();
        return {
          status: 'accepted',
          event: hitEvent,
          stepIndex: activeStepIndex,
          totalSteps: snapshots.length - 1,
        };
      }

      activeStepIndex += 1;
      const solvedEvent = emitSolved();
      state.solved = true;
      updateState();
      bumpRevision();
      return {
        status: 'solved',
        event: solvedEvent,
        stepIndex: submittedStepIndex,
        totalSteps: snapshots.length - 1,
      };
    },
  };

  updateState();
  return lifecycle;
}
