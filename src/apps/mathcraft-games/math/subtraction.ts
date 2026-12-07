// Subtraction engine: unified for 1–4 digit operands.
// Steps are ordered least-significant-first (right-to-left).
// Each step's `expected` is the single resolved digit (0–9); borrowing is
// resolved within the column and surfaced as the step's `borrow` fact. The
// regrouped minuend is a render concern: the converter derives it from these
// facts (math/columnProjection.ts), never from stored layout state.
// Subtraction produces no auto-placed terminal carries.

import type {
  ColumnStep,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  MathStep,
  OperationEngine,
  ProblemConfig,
  SubtractionConfig,
  TerminalCarryFact,
} from './common';
import { digitRange, isValidDigitCount, normalizeBorrowMode, pairIsDuplicate, randomIntInclusive } from './common';

function buildSubtractionSteps(leftValue: number, rightValue: number): readonly ColumnStep[] {
  const leftDigits = Array.from(String(leftValue), Number);
  const rightDigits = Array.from(String(rightValue), Number);
  const maxDigits = Math.max(leftDigits.length, rightDigits.length);
  const steps: ColumnStep[] = [];
  let borrow = 0;

  for (let col = 0; col < maxDigits; col += 1) {
    const leftDigit = leftDigits[leftDigits.length - 1 - col] ?? 0;
    const rightDigit = rightDigits[rightDigits.length - 1 - col] ?? 0;
    const adjustedLeft = leftDigit - borrow;
    const needsBorrow = adjustedLeft < rightDigit;
    const result = needsBorrow ? adjustedLeft + 10 - rightDigit : adjustedLeft - rightDigit;
    steps.push({
      operation: 'subtraction',
      expected: result,
      writtenDigit: result,
      incomingCarry: 0,
      carryOut: 0,
      borrow: needsBorrow,
      place: col,
      leftDigit,
      rightDigit,
      role: { kind: 'column' },
    });
    borrow = needsBorrow ? 1 : 0;
  }

  return steps;
}

// Subtraction produces no auto-placed terminal carries (borrows resolve
// in-column; the answer never gains an auto-written leading digit).
const NO_TERMINAL_CARRIES: readonly TerminalCarryFact[] = [];

function assembleSubtractionProblem(
  left: number,
  right: number,
  steps: readonly ColumnStep[] = buildSubtractionSteps(left, right),
): GeneratedProblem {
  return {
    operation: 'subtraction',
    left,
    right,
    result: left - right,
    model: { steps, terminalCarries: NO_TERMINAL_CARRIES },
  };
}

// Config constraints keep their exact rules, order, and messages: generation
// relies on these throws to reject-and-retry candidate pairs.
function applyConfigConstraints(config: SubtractionConfig, left: number, right: number, steps: readonly ColumnStep[]): void {
  if (left < right) {
    throw new Error('Subtraction must remain non-negative.');
  }
  const result = left - right;
  const maxDifference = config.maxDifference;
  if (maxDifference !== undefined && result > maxDifference) {
    throw new Error('Subtraction result exceeds the configured maximum difference.');
  }
  const borrowMode = normalizeBorrowMode(config);
  const hasBorrow = steps.some((step) => step.borrow);
  if (borrowMode === 'required' && !hasBorrow) {
    throw new Error('Required borrow mode but no borrow step.');
  }
  if (borrowMode === 'forbidden' && hasBorrow) {
    throw new Error('Borrow forbidden but a borrow was required.');
  }
}

export function validateSubtractionConfig(config: SubtractionConfig): string | null {
  if (!isValidDigitCount(config.leftDigits)) {
    return 'Left operand digit count must be between 1 and 4.';
  }
  if (!isValidDigitCount(config.rightDigits)) {
    return 'Right operand digit count must be between 1 and 4.';
  }
  if (config.maxDifference !== undefined && (!Number.isInteger(config.maxDifference) || config.maxDifference < 0)) {
    return 'Subtraction maxDifference must be a non-negative integer.';
  }
  return null;
}

export function generateSubtraction(config: SubtractionConfig, options: GenerationOptions = {}): GenerationResult {
  const validation = validateSubtractionConfig(config);
  if (validation !== null) {
    return { ok: false, reason: validation };
  }
  const random = options.random ?? Math.random;
  const previousPair = options.previousPair;
  const maxAttempts = Math.max(options.maxAttempts ?? 150, 1);
  const leftRange = digitRange(config.leftDigits);
  const rightRange = digitRange(config.rightDigits);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const left = randomIntInclusive(leftRange.min, leftRange.max, random);
    const rightUpperBound = Math.min(left, rightRange.max);
    const right = randomIntInclusive(rightRange.min, Math.max(rightRange.min, rightUpperBound), random);
    if (pairIsDuplicate(previousPair, left, right)) {
      continue;
    }
    try {
      const steps = buildSubtractionSteps(left, right);
      applyConfigConstraints(config, left, right, steps);
      return { ok: true, problem: assembleSubtractionProblem(left, right, steps) };
    } catch {
      continue;
    }
  }

  return { ok: false, reason: 'No eligible subtraction problem could be generated.' };
}

export const subtractionEngine: OperationEngine = {
  operation: 'subtraction',
  label: 'Subtraction',
  operatorSymbol: '−',
  layoutKind: 'column',
  validateConfig: (config: ProblemConfig): string | null =>
    config.operation === 'subtraction' ? validateSubtractionConfig(config) : 'Unsupported operation.',
  defaultConfig: (): ProblemConfig => ({ operation: 'subtraction', leftDigits: 1, rightDigits: 1 }),
  generate: (config: ProblemConfig, options?: GenerationOptions): GenerationResult => {
    if (config.operation !== 'subtraction') {
      return { ok: false, reason: 'Unsupported operation.' };
    }
    return generateSubtraction(config, options);
  },
  buildSteps: (left: number, right: number): readonly MathStep[] => buildSubtractionSteps(left, right),
  createProblem: (left: number, right: number): GeneratedProblem => assembleSubtractionProblem(left, right),
  verifyArithmetic: (left: number, right: number, result: number): boolean => result === left - right,
};