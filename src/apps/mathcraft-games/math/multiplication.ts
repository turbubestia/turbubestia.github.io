// Multiplication engine: unified for 1–4 digit operands.
// Uses the spec's digit-by-digit model:
//   Phase A: for each right digit (LSB first), multiply left operand digit-by-digit
//            with carries → one `multiplication` step per (left digit × right digit),
//            tagged with its partial-product role (index + last-in-partial flag).
//   Phase B: only when right operand has ≥ 2 digits, add partial products column-wise
//            → `addition` steps (full-result contract), role 'column'.
// carryMode applies to Phase A steps only; Phase B carries are always allowed.
// Final-step carries of each partial (and of the phase-B sum) become auto-placed
// terminal-carry facts — never student steps. Layout geometry belongs to the
// column-family converter (math/columnProjection.ts).

import type {
  ColumnStep,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  MathStep,
  MultiplicationConfig,
  OperationEngine,
  ProblemConfig,
  TerminalCarryFact,
} from './common';
import { digitRange, isValidDigitCount, normalizeCarryMode, pairIsDuplicate, randomIntInclusive } from './common';

function buildMultiplicationSteps(leftValue: number, rightValue: number): {
  steps: readonly ColumnStep[];
  terminalCarries: readonly TerminalCarryFact[];
} {
  const leftDigits = Array.from(String(leftValue), Number).reverse(); // LSB first
  const rightDigits = Array.from(String(rightValue), Number).reverse(); // LSB first
  const leftLength = leftDigits.length;

  const steps: ColumnStep[] = [];
  const terminalCarries: TerminalCarryFact[] = [];

  // Phase A: for each right digit (LSB first), multiply left operand digit-by-digit.
  const rawPartialProducts: number[] = [];

  for (let r = 0; r < rightDigits.length; r += 1) {
    const rightDigit = rightDigits[r];
    let carry = 0;
    let partialProduct = 0;

    for (let l = 0; l < leftLength; l += 1) {
      const leftDigit = leftDigits[l];
      const result = leftDigit * rightDigit + carry;
      const carryOut = Math.floor(result / 10);
      const lastInPartial = l === leftLength - 1;
      steps.push({
        operation: 'multiplication',
        expected: result,
        writtenDigit: result % 10,
        incomingCarry: carry,
        carryOut,
        borrow: false,
        place: r + l,
        leftDigit,
        rightDigit,
        role: { kind: 'partial-product', partialIndex: r, lastInPartial },
      });
      partialProduct += (result % 10) * 10 ** l;
      carry = carryOut;
    }

    // Final carry from the most-significant left digit is part of the partial
    // product (auto-placed as its leading digit — an fact, not a student step).
    if (carry > 0) {
      partialProduct += carry * 10 ** leftLength;
      terminalCarries.push({ kind: 'partial-product', value: carry, place: r + leftLength, partialIndex: r });
    }

    rawPartialProducts.push(partialProduct);
  }

  // Phase B: add partial products column-wise (only when right operand has ≥ 2 digits).
  // The shifted values (each raw PP × 10^r) align the partial products by place
  // value so the column sums are correct.
  if (rightDigits.length >= 2) {
    const shiftedPartialProducts = rawPartialProducts.map((pp, r) => pp * 10 ** r);
    const maxCols = Math.max(...shiftedPartialProducts.map((pp) => String(pp).length));
    let carry = 0;

    for (let col = 0; col < maxCols; col += 1) {
      // Sum all partial product digits at this column.
      let columnSum = carry;
      for (const pp of shiftedPartialProducts) {
        const ppDigits = Array.from(String(pp), Number).reverse(); // LSB first
        columnSum += ppDigits[col] ?? 0;
      }

      const carryOut = Math.floor(columnSum / 10);
      // leftDigit = sum of PP digits at this column, rightDigit = 0 (multi-operand addition).
      const ppDigitSum = columnSum - carry;
      steps.push({
        operation: 'addition',
        expected: columnSum,
        writtenDigit: columnSum % 10,
        incomingCarry: carry,
        carryOut,
        borrow: false,
        place: col,
        leftDigit: ppDigitSum,
        rightDigit: 0,
        role: { kind: 'column' },
      });
      carry = carryOut;
    }

    // The final sum column's carry becomes an auto-placed leading answer digit.
    if (carry > 0) {
      terminalCarries.push({ kind: 'answer', value: carry, place: maxCols });
    }
  }

  return { steps, terminalCarries };
}

function assembleMultiplicationProblem(
  left: number,
  right: number,
  built: { steps: readonly ColumnStep[]; terminalCarries: readonly TerminalCarryFact[] } = buildMultiplicationSteps(left, right),
): GeneratedProblem {
  return {
    operation: 'multiplication',
    left,
    right,
    result: left * right,
    model: { steps: built.steps, terminalCarries: built.terminalCarries },
  };
}

// Config constraints keep their exact rules, order, and messages: generation
// relies on these throws to reject-and-retry candidate pairs.
function applyConfigConstraints(config: MultiplicationConfig, left: number, right: number, steps: readonly ColumnStep[]): void {
  const minFactor = config.minFactor;
  const maxFactor = config.maxFactor;
  if (minFactor !== undefined && (left < minFactor || right < minFactor)) {
    throw new Error('Multiplication operands below the configured minimum factor.');
  }
  if (maxFactor !== undefined && (left > maxFactor || right > maxFactor)) {
    throw new Error('Multiplication operands above the configured maximum factor.');
  }

  const carryMode = normalizeCarryMode(config);
  // carryMode applies to Phase A (multiplication-class) steps only.
  const hasPhaseACarry = steps.some((step) => step.role.kind === 'partial-product' && step.carryOut > 0);
  if (carryMode === 'required' && !hasPhaseACarry) {
    throw new Error('Required carry mode but no Phase A multiplication step carries.');
  }
  if (carryMode === 'forbidden' && hasPhaseACarry) {
    throw new Error('Carry forbidden but a Phase A multiplication step requires a carry.');
  }
}

export function validateMultiplicationConfig(config: MultiplicationConfig): string | null {
  if (!isValidDigitCount(config.leftDigits)) {
    return 'Left operand digit count must be between 1 and 4.';
  }
  if (!isValidDigitCount(config.rightDigits)) {
    return 'Right operand digit count must be between 1 and 4.';
  }
  if (config.minFactor !== undefined && (!Number.isInteger(config.minFactor) || config.minFactor < 1)) {
    return 'Multiplication minFactor must be a positive integer.';
  }
  if (config.maxFactor !== undefined && (!Number.isInteger(config.maxFactor) || config.maxFactor > 9999)) {
    return 'Multiplication maxFactor must be an integer <= 9999.';
  }
  if (config.minFactor !== undefined && config.maxFactor !== undefined && config.minFactor > config.maxFactor) {
    return 'Multiplication minFactor cannot exceed maxFactor.';
  }
  return null;
}

export function generateMultiplication(config: MultiplicationConfig, options: GenerationOptions = {}): GenerationResult {
  const validation = validateMultiplicationConfig(config);
  if (validation !== null) {
    return { ok: false, reason: validation };
  }
  const random = options.random ?? Math.random;
  const previousPair = options.previousPair;
  const maxAttempts = Math.max(options.maxAttempts ?? 200, 1);
  const leftRange = digitRange(config.leftDigits);
  const rightRange = digitRange(config.rightDigits);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    let left = randomIntInclusive(leftRange.min, leftRange.max, random);
    let right = randomIntInclusive(rightRange.min, rightRange.max, random);

    // Apply factor range constraints (for single-digit-style configs).
    if (config.minFactor !== undefined) {
      left = Math.max(left, config.minFactor);
      right = Math.max(right, config.minFactor);
    }
    if (config.maxFactor !== undefined) {
      left = Math.min(left, config.maxFactor);
      right = Math.min(right, config.maxFactor);
    }

    if (pairIsDuplicate(previousPair, left, right)) {
      continue;
    }
    try {
      const built = buildMultiplicationSteps(left, right);
      applyConfigConstraints(config, left, right, built.steps);
      return { ok: true, problem: assembleMultiplicationProblem(left, right, built) };
    } catch {
      continue;
    }
  }

  return { ok: false, reason: 'No eligible multiplication problem could be generated.' };
}

export const multiplicationEngine: OperationEngine = {
  operation: 'multiplication',
  label: 'Multiplication',
  operatorSymbol: '×',
  layoutKind: 'column',
  validateConfig: (config: ProblemConfig): string | null =>
    config.operation === 'multiplication' ? validateMultiplicationConfig(config) : 'Unsupported operation.',
  defaultConfig: (): ProblemConfig => ({ operation: 'multiplication', leftDigits: 1, rightDigits: 1 }),
  generate: (config: ProblemConfig, options?: GenerationOptions): GenerationResult => {
    if (config.operation !== 'multiplication') {
      return { ok: false, reason: 'Unsupported operation.' };
    }
    return generateMultiplication(config, options);
  },
  buildSteps: (left: number, right: number): readonly MathStep[] => buildMultiplicationSteps(left, right).steps,
  createProblem: (left: number, right: number): GeneratedProblem => assembleMultiplicationProblem(left, right),
  verifyArithmetic: (left: number, right: number, result: number): boolean => result === left * right,
};