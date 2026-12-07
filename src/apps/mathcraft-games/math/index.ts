// Public facade for the Mathcraft math domain.
// Re-exports all types/helpers from common, dispatches validation/generation
// through the operation engine registry, and provides grade presets +
// verification. Engines carry facts and arithmetic only; render state is
// projected lazily by family converters (columnProjection,
// longDivisionProjection).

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
import { projectSnapshot, validateSnapshot } from './columnProjection';
import { OPERATION_ENGINES } from './registry';

// Re-export all public types and helpers.
export type {
  AdditionConfig,
  CarryMode,
  ColumnStep,
  ColumnWorkSnapshot,
  DivisionConfig,
  DivisionStep,
  DivisionStepPhase,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  GradeLevel,
  GradePreset,
  LayoutKind,
  LongDivisionWorkRow,
  LongDivisionWorkRowKind,
  LongDivisionWorkSnapshot,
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
  RemainderDecoration,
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
  normalizeRemainderMode,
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

// ─── Verification ─────────────────────────────────────────────────────────────

/**
 * Verifies a problem through both owning layers (MOR-10): the engine checks
 * its arithmetic formula (`left op right === result`), and the family converter
 * validates the render geometry of every projected state — matrix
 * rectangularity, operator-line bounds, progression shape, and final-answer
 * text consistency. The boolean contract is unchanged; gameplay/lifecycle/
 * tuning paths never consult render structures.
 */
export function verifyProblem(problem: GeneratedProblem): boolean {
  const engine = findEngine(problem.operation);
  if (engine === undefined || !engine.verifyArithmetic(problem.left, problem.right, problem.result)) {
    return false;
  }

  const totalSteps = problem.model.steps.length;
  for (let cursor = 0; cursor <= totalSteps; cursor += 1) {
    if (validateSnapshot(problem, projectSnapshot(problem, cursor), cursor) !== null) {
      return false;
    }
  }
  return true;
}