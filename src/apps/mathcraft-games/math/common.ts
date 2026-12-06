// Shared types and pure helpers for the Mathcraft math domain.
// No imports from operation-specific modules (addition, subtraction, multiplication)
// or the registry, keeping a clean dependency DAG:
//   common ← operations ← registry ← {columnProjection, index barrel}
//
// Presentation-boundary invariant (MOR-02/MOR-03): everything a renderer needs
// either exists in the step model below or is derivable by a family converter
// from model facts + problem facts; nothing render-only lives in the model
// (no display row/column indices, no matrix cells), and nothing model-only is
// lost in conversion (expected answers, regrouping semantics, place-value
// anchors and auto-placed terminal carries all survive projection).

export const SUPPORTED_OPERATIONS = ['addition', 'subtraction', 'multiplication'] as const;
export type OperationType = (typeof SUPPORTED_OPERATIONS)[number];
export type CarryMode = 'allowed' | 'required' | 'forbidden';
export type GradeLevel = 2 | 3 | 4;
export type RandomSource = () => number;

export type RowType = 'number' | 'carry';

export type MatrixCell =
  | { kind: 'skip' }
  | { kind: 'empty'; active: boolean }
  | { kind: 'value'; value: number };

export interface OperatorLine {
  afterRow: number;
  operation: OperationType;
}

// ─── Render snapshots (layout-tagged discriminated union) ────────────────────
// The column-family render types above live under this union. Snapshots are
// produced lazily by family converters (math/columnProjection.ts), never stored
// on generated problems. The layout tag routes snapshots to their work view
// (decision D5: the tag lives on the render snapshot only — produced by the
// family converter at projection time, consumed by the view dispatcher; it is
// never carried on GeneratedProblem).

/** Presentation families. Initially only the column layout (+/−/×). */
export type LayoutKind = 'column';

export interface ColumnWorkSnapshot {
  /** Routing tag identifying the presentation family that produced this snapshot. */
  layout: LayoutKind;
  stepIndex: number | null;
  problemOperation: OperationType;
  stepOperation: OperationType | null;
  operandCount: number;
  expected: number | null;
  rowTypes: readonly RowType[];
  problemMatrix: readonly (readonly MatrixCell[])[];
  operatorLines: readonly OperatorLine[];
}

/**
 * Render snapshots form a discriminated union keyed on layout kind — a single
 * bloated universal snapshot type is excluded by design (MOR-03 revised).
 */
export type RenderSnapshot = ColumnWorkSnapshot;

// ─── Step model (presentation-free) ──────────────────────────────────────────
// Ordered arithmetic steps produced by operation engines. Steps carry the
// facts a family converter needs to project any column-layout render state:
// the expected answer, the operation class, regrouping semantics, semantic
// place-value anchors, and structural roles. Auto-placed terminal carries are
// model facts (never student steps).

/** Structural role a step plays in the written work. */
export type MathStepRole =
  | { kind: 'column' }
  | { kind: 'partial-product'; partialIndex: number; lastInPartial: boolean };

export interface MathStep {
  /**
   * The operation class this step performs. Phase-B partial-product sums inside
   * multiplication problems are 'addition' steps — tuning weights per step
   * class, not per problem operation.
   */
  operation: OperationType;
  /** The single number the student enters for this step (the full column value). */
  expected: number;
  /** The digit written into this step's place once resolved. */
  writtenDigit: number;
  /** Regrouping carried into this step from the next-lower place. */
  incomingCarry: number;
  /** Carry this step produces toward the next-higher place (0 when none). */
  carryOut: number;
  /** True when this place resolved by borrowing (subtraction). */
  borrow: boolean;
  /** Semantic place-value anchor: 0 = ones, 1 = tens, ... never a display index. */
  place: number;
  /** Operand digits combined by this step (phase-B sums store the column digit sum). */
  leftDigit: number;
  rightDigit: number;
  /** Structural role within the written work. */
  role: MathStepRole;
}

/**
 * Auto-placed leading digit produced by a final-step carry. Terminal carries
 * are facts the converter places; they are never student steps. `place` is the
 * semantic place-value anchor the digit lands at.
 */
export type TerminalCarryFact =
  | { kind: 'answer'; value: number; place: number }
  | { kind: 'partial-product'; value: number; place: number; partialIndex: number };

/** Presentation-free ordered step model of one generated problem. */
export interface StepModel {
  /** Ordered steps: least-significant-first within phases, phases in order. */
  steps: readonly MathStep[];
  /** Auto-placed terminal carries derived from final-step carries. */
  terminalCarries: readonly TerminalCarryFact[];
}

// ─── Unified problem configuration ────────────────────────────────────────────
// Each operation has ONE config shape. Single-digit is the 1×1 case.
// Digit counts are 1–4 (validated at generation time).

export interface AdditionConfig {
  operation: 'addition';
  leftDigits: number;
  rightDigits: number;
  carryMode?: CarryMode;
  maxResult?: number;
}

export interface SubtractionConfig {
  operation: 'subtraction';
  leftDigits: number;
  rightDigits: number;
  borrowMode?: CarryMode;
  maxDifference?: number;
}

export interface MultiplicationConfig {
  operation: 'multiplication';
  leftDigits: number;
  rightDigits: number;
  carryMode?: CarryMode;
  minFactor?: number;
  maxFactor?: number;
}

export type ProblemConfig = AdditionConfig | SubtractionConfig | MultiplicationConfig;

// ─── Generated problem ────────────────────────────────────────────────────────
// Problems carry only the presentation-free step model plus operand/result
// facts (MOR-03 revised: steps-only generation). Render state is projected
// lazily from the model by family converters — snapshots are never materialized
// or stored at generation time.

export interface GeneratedProblem {
  operation: OperationType;
  left: number;
  right: number;
  result: number;
  /** Presentation-free ordered step model; render snapshots project from it. */
  model: StepModel;
}

// ─── Generation options and result ────────────────────────────────────────────

export interface GenerationOptions {
  previousPair?: readonly [number, number];
  random?: RandomSource;
  maxAttempts?: number;
}

export type GenerationResult =
  | { ok: true; problem: GeneratedProblem }
  | { ok: false; reason: string };

// ─── Operation engine interface ───────────────────────────────────────────────
// Each operation is a derived implementation of this common arithmetic-model
// contract (MOR-01). The interface contains NO damage, hit-value, or game-domain
// concept (decision D3): combat weighting lives in math/tuning.ts as a balance
// concern, and no engine exposes it. Engines contribute facts and arithmetic
// only — never layout geometry, which belongs to family converters.

export interface OperationEngine {
  /** Operation key this engine implements (registry parity anchor). */
  readonly operation: OperationType;
  /** Human-readable label (view metadata; flows through the registry). */
  readonly label: string;
  /** Display symbol for the operation's operator line (view metadata). */
  readonly operatorSymbol: string;
  /** The presentation family this operation's problems project through. */
  readonly layoutKind: LayoutKind;
  /** Config validation with reason-string failures; null means valid. */
  validateConfig(config: ProblemConfig): string | null;
  /** Baseline sensible config factory (not yet wired into consumers; MOR-08). */
  defaultConfig(): ProblemConfig;
  /** Problem generation honoring GenerationOptions (attempt budgets, injection points). */
  generate(config: ProblemConfig, options?: GenerationOptions): GenerationResult;
  /** Ordered step-model production for an explicit operand pair. */
  buildSteps(left: number, right: number): readonly MathStep[];
  /**
   * Assembles a problem from an explicit operand pair without config
   * constraints — generation applies its constraints on top of the same
   * construction. Used by tests/fixtures that need known pairs.
   */
  createProblem(left: number, right: number): GeneratedProblem;
  /** Arithmetic formula check: true when `result` matches this operation's formula. */
  verifyArithmetic(left: number, right: number, result: number): boolean;
}

// ─── Grade preset ─────────────────────────────────────────────────────────────

export interface GradePreset {
  name: string;
  enabled: ProblemConfig[];
}

// ─── Pure helpers ─────────────────────────────────────────────────────────────

const MIN_DIGITS = 1;
const MAX_DIGITS = 4;

export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function randomIntInclusive(min: number, max: number, random: RandomSource): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

/** Returns the [min, max] range for a given digit count (no leading zeros). */
export function digitRange(digitCount: number): { min: number; max: number } {
  const min = 10 ** (digitCount - 1);
  const max = 10 ** digitCount - 1;
  return { min, max };
}

/** Validates that a digit count is within the supported 1–4 range. */
export function isValidDigitCount(digitCount: number): boolean {
  return Number.isInteger(digitCount) && digitCount >= MIN_DIGITS && digitCount <= MAX_DIGITS;
}

export function normalizeCarryMode(config: {
  carryMode?: CarryMode;
}): CarryMode {
  const explicit = config.carryMode;
  if (explicit === 'allowed' || explicit === 'required' || explicit === 'forbidden') {
    return explicit;
  }
  return 'allowed';
}

export function normalizeBorrowMode(config: {
  borrowMode?: CarryMode;
}): CarryMode {
  const explicit = config.borrowMode;
  if (explicit === 'allowed' || explicit === 'required' || explicit === 'forbidden') {
    return explicit;
  }
  return 'allowed';
}

/** Checks whether a candidate pair duplicates the immediately previous pair. */
export function pairIsDuplicate(
  previousPair: readonly [number, number] | undefined,
  left: number,
  right: number,
): boolean {
  return previousPair !== undefined && previousPair[0] === left && previousPair[1] === right;
}
