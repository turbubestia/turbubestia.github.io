// Addition engine: unified for 1–4 digit operands.
// Steps are ordered least-significant-first (right-to-left).
// Each step's `expected` is the full column sum (may be ≥ 10); `writtenDigit`
// is the digit that lands in the step's place. A final carry (if any) is an
// auto-placed terminal-carry fact — not a student step.
// The engine exposes facts and arithmetic only; layout geometry belongs to the
// column-family converter (math/columnProjection.ts).

import type {
  AdditionConfig,
  ColumnStep,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  MathStep,
  OperationEngine,
  ProblemConfig,
  TerminalCarryFact,
} from './common';
import { digitRange, isValidDigitCount, normalizeCarryMode, pairIsDuplicate, randomIntInclusive } from './common';

function buildAdditionSteps(leftValue: number, rightValue: number): readonly ColumnStep[] {
  const leftDigits = Array.from(String(leftValue), Number);
  const rightDigits = Array.from(String(rightValue), Number);
  const maxDigits = Math.max(leftDigits.length, rightDigits.length);
  const steps: ColumnStep[] = [];
  let carry = 0;

  for (let col = 0; col < maxDigits; col += 1) {
    const leftDigit = leftDigits[leftDigits.length - 1 - col] ?? 0;
    const rightDigit = rightDigits[rightDigits.length - 1 - col] ?? 0;
    const result = leftDigit + rightDigit + carry;
    const carryOut = Math.floor(result / 10);
    steps.push({
      operation: 'addition',
      expected: result,
      writtenDigit: result % 10,
      incomingCarry: carry,
      carryOut,
      borrow: false,
      place: col,
      leftDigit,
      rightDigit,
      role: { kind: 'column' },
    });
    carry = carryOut;
  }

  return steps;
}

function buildTerminalCarries(steps: readonly ColumnStep[]): readonly TerminalCarryFact[] {
  // The final step's carry becomes the leading result digit — auto-placed,
  // never a student step. It lands one place above the highest operand place.
  const last = steps[steps.length - 1];
  if (last !== undefined && last.carryOut > 0) {
    return [{ kind: 'answer', value: last.carryOut, place: steps.length }];
  }
  return [];
}

function assembleAdditionProblem(
  left: number,
  right: number,
  steps: readonly ColumnStep[] = buildAdditionSteps(left, right),
): GeneratedProblem {
  return {
    operation: 'addition',
    left,
    right,
    result: left + right,
    model: { steps, terminalCarries: buildTerminalCarries(steps) },
  };
}

// Config constraints keep their exact rules, order, and messages: generation
// relies on these throws to reject-and-retry candidate pairs.
function applyConfigConstraints(config: AdditionConfig, left: number, right: number, steps: readonly ColumnStep[]): void {
  const result = left + right;
  const maxResult = config.maxResult;
  if (maxResult !== undefined && result > maxResult) {
    throw new Error('Addition result exceeds the configured maximum.');
  }
  const carryMode = normalizeCarryMode(config);
  const hasCarry = steps.some((step) => step.carryOut > 0);
  if (carryMode === 'required' && !hasCarry) {
    throw new Error('Required carry mode but no carry step.');
  }
  if (carryMode === 'forbidden' && hasCarry) {
    throw new Error('Carry forbidden but a carry was required.');
  }
}

export function validateAdditionConfig(config: AdditionConfig): string | null {
  if (!isValidDigitCount(config.leftDigits)) {
    return 'Left operand digit count must be between 1 and 4.';
  }
  if (!isValidDigitCount(config.rightDigits)) {
    return 'Right operand digit count must be between 1 and 4.';
  }
  if (config.maxResult !== undefined && (!Number.isInteger(config.maxResult) || config.maxResult < 2)) {
    return 'Addition maxResult must be an integer >= 2.';
  }
  return null;
}

export function generateAddition(config: AdditionConfig, options: GenerationOptions = {}): GenerationResult {
  const validation = validateAdditionConfig(config);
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
    const right = randomIntInclusive(rightRange.min, rightRange.max, random);
    if (pairIsDuplicate(previousPair, left, right)) {
      continue;
    }
    try {
      const steps = buildAdditionSteps(left, right);
      applyConfigConstraints(config, left, right, steps);
      return { ok: true, problem: assembleAdditionProblem(left, right, steps) };
    } catch {
      continue;
    }
  }

  return { ok: false, reason: 'No eligible addition problem could be generated.' };
}

export const additionEngine: OperationEngine = {
  operation: 'addition',
  label: 'Addition',
  operatorSymbol: '+',
  layoutKind: 'column',
  validateConfig: (config: ProblemConfig): string | null =>
    config.operation === 'addition' ? validateAdditionConfig(config) : 'Unsupported operation.',
  defaultConfig: (): ProblemConfig => ({ operation: 'addition', leftDigits: 1, rightDigits: 1 }),
  generate: (config: ProblemConfig, options?: GenerationOptions): GenerationResult => {
    if (config.operation !== 'addition') {
      return { ok: false, reason: 'Unsupported operation.' };
    }
    return generateAddition(config, options);
  },
  buildSteps: (left: number, right: number): readonly MathStep[] => buildAdditionSteps(left, right),
  createProblem: (left: number, right: number): GeneratedProblem => assembleAdditionProblem(left, right),
  verifyArithmetic: (left: number, right: number, result: number): boolean => result === left + right,
};