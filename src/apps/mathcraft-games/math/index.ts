// Public facade for the Mathcraft math domain.
// Re-exports all types/helpers from common, dispatches validation/generation
// through the operation engine registry, and provides grade presets +
// verification. Engines carry facts and arithmetic only; render state is
// projected lazily by family converters (columnProjection).

import type {
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  GradeLevel,
  GradePreset,
  OperationEngine,
  OperationType,
  ProblemConfig,
} from './common';
import { projectSnapshot } from './columnProjection';
import { OPERATION_ENGINES } from './registry';

// Re-export all public types and helpers.
export type {
  AdditionConfig,
  CarryMode,
  ColumnWorkSnapshot,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  GradeLevel,
  GradePreset,
  LayoutKind,
  MatrixCell,
  MathStep,
  MathStepRole,
  MultiplicationConfig,
  OperationEngine,
  OperatorLine,
  OperationType,
  ProblemConfig,
  RandomSource,
  RenderSnapshot,
  RowType,
  StepModel,
  SubtractionConfig,
  TerminalCarryFact,
} from './common';
export {
  SUPPORTED_OPERATIONS,
  createSeededRandom,
  digitRange,
  isValidDigitCount,
  normalizeBorrowMode,
  normalizeCarryMode,
  pairIsDuplicate,
  randomIntInclusive,
} from './common';
export { OPERATION_ENGINES, REGISTERED_OPERATIONS } from './registry';

// ─── Engine lookup ────────────────────────────────────────────────────────────
// Runtime-safe lookup: unknown/corrupted keys resolve to { ok:false, reason }
// through validate-before-generate — never a silent default.

function findEngine(operation: OperationType): OperationEngine | undefined {
  return (OPERATION_ENGINES as Record<string, OperationEngine | undefined>)[operation];
}

// ─── Dispatch: validation ─────────────────────────────────────────────────────

export function validateProblemConfig(config: ProblemConfig): { ok: true } | { ok: false; reason: string } {
  const engine = findEngine(config.operation);
  if (engine === undefined) {
    return { ok: false, reason: 'Unsupported operation.' };
  }
  const reason = engine.validateConfig(config);
  return reason === null ? { ok: true } : { ok: false, reason };
}

export function assertValidProblemConfig(config: ProblemConfig): void {
  const result = validateProblemConfig(config);
  if (!result.ok) {
    throw new Error(result.reason);
  }
}

// ─── Dispatch: generation ─────────────────────────────────────────────────────

export function generateProblem(config: ProblemConfig, options: GenerationOptions = {}): GenerationResult {
  const validation = validateProblemConfig(config);
  if (!validation.ok) {
    return { ok: false, reason: validation.reason };
  }
  const engine = findEngine(config.operation);
  if (engine === undefined) {
    return { ok: false, reason: 'Unsupported operation.' };
  }
  return engine.generate(config, options);
}

// ─── Grade presets ────────────────────────────────────────────────────────────

export function getGradePreset(level: GradeLevel): GradePreset {
  if (level === 2) {
    return {
      name: 'Grade 2',
      enabled: [
        { operation: 'addition', leftDigits: 1, rightDigits: 1, maxResult: 20 },
        { operation: 'subtraction', leftDigits: 1, rightDigits: 1, maxDifference: 20 },
      ],
    };
  }

  if (level === 3) {
    return {
      name: 'Grade 3',
      enabled: [
        { operation: 'multiplication', leftDigits: 1, rightDigits: 1, minFactor: 1, maxFactor: 5 },
        { operation: 'addition', leftDigits: 3, rightDigits: 3, carryMode: 'allowed' },
        { operation: 'subtraction', leftDigits: 3, rightDigits: 3, borrowMode: 'allowed' },
      ],
    };
  }

  return {
    name: 'Grade 4',
    enabled: [
      { operation: 'multiplication', leftDigits: 1, rightDigits: 1, minFactor: 1, maxFactor: 12 },
      { operation: 'addition', leftDigits: 4, rightDigits: 4, carryMode: 'allowed' },
      { operation: 'subtraction', leftDigits: 4, rightDigits: 4, borrowMode: 'allowed' },
      { operation: 'multiplication', leftDigits: 2, rightDigits: 1, carryMode: 'allowed' },
    ],
  };
}

export const GRADE_PRESETS: Record<GradeLevel, GradePreset> = {
  2: getGradePreset(2),
  3: getGradePreset(3),
  4: getGradePreset(4),
};

export const getGradeDefaults = getGradePreset;

// ─── Verification ─────────────────────────────────────────────────────────────

/**
 * Verifies the problem arithmetic and the shape/progression of its projected
 * work snapshots. Render state is sourced through the family projection (the
 * stored snapshot list no longer exists); Phase 2 splits this into engine
 * formula checks plus converter-output geometry checks.
 */
export function verifyProblem(problem: GeneratedProblem): boolean {
  const snapshots = Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) =>
    projectSnapshot(problem, cursor),
  );
  if (snapshots.length === 0) return false;

  // Check final result via the owning engine's arithmetic formula.
  const engine = findEngine(problem.operation);
  if (engine === undefined || !engine.verifyArithmetic(problem.left, problem.right, problem.result)) {
    return false;
  }

  const finalSnapshot = snapshots.at(-1);
  if (finalSnapshot === undefined) return false;
  const answerRowIndex = finalSnapshot.rowTypes.lastIndexOf('number');
  const answerRow = finalSnapshot.problemMatrix[answerRowIndex];
  if (answerRow === undefined || answerRow.some((cell) => cell.kind === 'empty')) return false;
  const answerText = answerRow.map((cell) => cell.kind === 'value' ? String(cell.value) : '').join('');
  if (Number(answerText) !== problem.result) return false;

  return snapshots.every((snapshot, index) => {
    const isComplete = index === snapshots.length - 1;
    const hasRectangularMatrix = snapshot.problemMatrix.length > 0 &&
      snapshot.rowTypes.length === snapshot.problemMatrix.length &&
      snapshot.problemMatrix.every((row) => row.length === snapshot.problemMatrix[0].length);
    const hasValidOperatorLines = snapshot.operatorLines.every((line) =>
      line.afterRow >= 0 && line.afterRow < snapshot.problemMatrix.length - 1,
    );
    if (
      snapshot.problemOperation !== problem.operation ||
      snapshot.operandCount !== 2 ||
      !hasRectangularMatrix ||
      !hasValidOperatorLines
    ) {
      return false;
    }

    if (isComplete) {
      return snapshot.stepIndex === null && snapshot.stepOperation === null && snapshot.expected === null;
    }

    return snapshot.stepIndex === index &&
      snapshot.stepOperation !== null &&
      snapshot.expected !== null &&
      snapshot.problemMatrix.flat().some((cell) => cell.kind === 'empty' && cell.active);
  });
}

export const evaluateProblem = verifyProblem;