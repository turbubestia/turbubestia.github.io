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

export const SUPPORTED_OPERATIONS = ['addition', 'subtraction', 'multiplication', 'division'] as const;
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
// The family render types live under this union. Snapshots are produced lazily
// by family converters (math/columnProjection.ts, math/longDivisionProjection.ts),
// never stored on generated problems. The layout tag routes snapshots to their
// work view (decision D5: the tag lives on the render snapshot only — produced
// by the family converter at projection time, consumed by the view dispatcher;
// it is never carried on GeneratedProblem).

/** Presentation families: the column layout (+/−/×) and the long-division layout. */
export type LayoutKind = 'column' | 'longDiv';

export interface ColumnWorkSnapshot {
  /** Routing tag identifying the presentation family that produced this snapshot. */
  layout: 'column';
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
export type RenderSnapshot = ColumnWorkSnapshot | LongDivisionWorkSnapshot;

// ─── Long-division render snapshot (second family member, D8) ────────────────
// Carries the dispatcher/lifecycle parity fields plus the six structural
// facts of the written long-division layout. All placement knowledge (bracket
// geometry, divisor rail, quotient-row alignment, work-row layout,
// partial-dividend assembly, operator-line positions, decoration suppression)
// is converter-owned; this type is the contract the converter produces and the
// view reads.
//
// Cell-state convention (LD-15, shared with the column family): `skip` marks
// unused positions only — never "not yet progressed". A pending in-span cell
// at a model-known place is a faint `empty`; `empty.active` marks the single
// target the active step populates.

/**
 * Row kind of a rendered work row below the bar: the per-cycle product, the
 * merged partial-dividend row (difference digits + brought-down digit), or the
 * final cycle's standalone difference (the remainder).
 */
export type LongDivisionWorkRowKind = 'product' | 'partial-dividend' | 'difference';

/** One rendered row below the bar: its kind, owning cycle, and place-aligned cells. */
export interface LongDivisionWorkRow {
  kind: LongDivisionWorkRowKind;
  /** Cycle index the row belongs to (converter placement fact). */
  cycle: number;
  /** Place-aligned cells, most-significant-first; reuse of MatrixCell (P4). */
  cells: readonly MatrixCell[];
}

/**
 * The remainder decoration (D12): a visible marker rendered from the model's
 * final-difference fact — never derived from, checked against, or enterable by
 * the student. `placement` is the fixed decoration position: beside the
 * quotient row — right side, same visual line (LD-07).
 */
export interface RemainderDecoration {
  value: number;
  placement: 'quotient-row';
}

export interface LongDivisionWorkSnapshot {
  /** Routing tag identifying the presentation family that produced this snapshot. */
  layout: 'longDiv';
  stepIndex: number | null;
  problemOperation: OperationType;
  stepOperation: OperationType | null;
  expected: number | null;
  /** Divisor digits on the left bracket rail — always resolved, never active. */
  divisorRail: readonly MatrixCell[];
  /** One cell per dividend-digit position, MSB-first, aligned above the dividend; zeros as written (D11). */
  quotientRow: readonly MatrixCell[];
  /** Dividend digits inside the bracket — static for the whole problem, never mutated. */
  dividendRow: readonly MatrixCell[];
  /**
   * Ordered rows below the bar — 2 per dividend digit (LD-13): a product row
   * plus the merged partial-dividend row per non-final cycle, and a product
   * row plus the standalone difference (remainder) row in the final cycle.
   */
  workRows: readonly LongDivisionWorkRow[];
  /**
   * Subtraction bars, one per product row (`afterRow` indexes `workRows`) —
   * converter facts the view renders through the shared operator-line
   * convention, never inferred from step data (LD-14).
   */
  operatorLines: readonly OperatorLine[];
  /**
   * Non-null only on the completed snapshot with remainder > 0 (D12 — no R0);
   * renders beside the quotient row (LD-07).
   */
  remainderDecoration: RemainderDecoration | null;
}

// ─── Step model (presentation-free) ──────────────────────────────────────────
// Ordered arithmetic steps produced by operation engines, as a
// family-discriminated union (D6): every step carries the shared core —
// `operation`, `expected`, `place`, `role` — and each family member carries
// only its own facts. Column steps carry regrouping semantics and operand
// digits; division steps carry cycle-phase facts only. Division's remainder
// and quotient facts live in the step model, never on GeneratedProblem (D1),
// and the divisor-left visual order is converter knowledge, never model
// notation (D5). Auto-placed terminal carries are model facts (never student
// steps); division problems carry none.

/** Structural role a step plays in the written work. */
export type MathStepRole =
  | { kind: 'column' }
  | { kind: 'partial-product'; partialIndex: number; lastInPartial: boolean }
  | { kind: 'long-division' };

/**
 * Shared core every step member carries — the only fields the lifecycle and
 * tuning layers read, which keeps them family-agnostic.
 */
interface MathStepCore {
  /**
   * The operation class this step performs. Phase-B partial-product sums inside
   * multiplication problems are 'addition' steps — tuning weights per step
   * class, not per problem operation. Division steps all carry 'division' (D4:
   * they never reuse the multiplication/subtraction classes).
   */
  operation: OperationType;
  /** The single number the student enters for this step. */
  expected: number;
  /** Semantic place-value anchor: 0 = ones, 1 = tens, ... never a display index. */
  place: number;
  /** Structural role within the written work. */
  role: MathStepRole;
}

/** Column-family step: the written-column contract, keeping every legacy column fact. */
export interface ColumnStep extends MathStepCore {
  /** The digit written into this step's place once resolved. */
  writtenDigit: number;
  /** Regrouping carried into this step from the next-lower place. */
  incomingCarry: number;
  /** Carry this step produces toward the next-higher place (0 when none). */
  carryOut: number;
  /** True when this place resolved by borrowing (subtraction). */
  borrow: boolean;
  /** Operand digits combined by this step (phase-B sums store the column digit sum). */
  leftDigit: number;
  rightDigit: number;
}

/** Division step phases: Divide → Multiply → Subtract → Bring Down, per cycle. */
export type DivisionStepPhase = 'quotient' | 'product' | 'difference' | 'bring-down';

/**
 * Division-family step: cycle facts only — no carry/borrow/operand-digit
 * fields (D6: no dead fields). `place` anchors the quotient-digit place for
 * quotient/product/difference steps and the brought-down dividend digit's
 * place for bring-down steps.
 */
export interface DivisionStep extends MathStepCore {
  /** Zero-based cycle index; cycles are uniform, one per dividend digit. */
  cycle: number;
  /** Which phase of the cycle this step performs. */
  phase: DivisionStepPhase;
}

/**
 * Presentation-free ordered step model union. Families never see each other's
 * fields: column projectors narrow to ColumnStep, the long-div converter to
 * DivisionStep.
 */
export type MathStep = ColumnStep | DivisionStep;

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
  /**
   * Ordered steps the cursor walks. Column family: least-significant-first
   * within phases, phases in order. Division family: most-significant-first
   * uniform cycles (D6).
   */
  steps: readonly MathStep[];
  /** Auto-placed terminal carries derived from final-step carries; empty for division. */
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

export interface DivisionConfig {
  operation: 'division';
  /** Dividend digit count (1–4); `left` = dividend per D5. */
  leftDigits: number;
  /**
   * Divisor digit count — locked to 1 at launch (D14); the field stays in the
   * shape so widening later is a validation change, not a migration.
   */
  rightDigits: number;
  remainderMode?: CarryMode;
}

export type ProblemConfig = AdditionConfig | SubtractionConfig | MultiplicationConfig | DivisionConfig;

// ─── Generated problem ────────────────────────────────────────────────────────
// Problems carry only the presentation-free step model plus operand/result
// facts (MOR-03 revised: steps-only generation). Render state is projected
// lazily from the model by family converters — snapshots are never materialized
// or stored at generation time.

export interface GeneratedProblem {
  operation: OperationType;
  left: number;
  right: number;
  /**
   * The problem's answer: sum, difference, product — or the quotient for
   * division (D1: the remainder stays as the final difference step's value;
   * there is no remainder field here).
   */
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

export function normalizeRemainderMode(config: {
  remainderMode?: CarryMode;
}): CarryMode {
  const explicit = config.remainderMode;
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
