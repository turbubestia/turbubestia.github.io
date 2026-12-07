// Division engine: integer long division with remainder (the classic written
// algorithm) — the first operation outside the column family.
// `left` = dividend, `right` = divisor, `result` = floor quotient (D5); the
// remainder is the final difference step's value, never a problem field (D1).
// Steps are ordered MOST-significant-first in uniform cycles — one per dividend
// digit, so an n-digit dividend yields exactly 4n − 1 steps (P2): quotient
// digit, product, difference, then bring-down (omitted in the final cycle).
// A partial dividend below the divisor yields quotient 0 — zeros are always
// allowed and shown as written (D11). Division produces no auto-placed terminal
// carries: the remainder is a student step and the quotient is never
// auto-placed. Layout geometry belongs to the long-div family converter
// (math/longDivisionProjection.ts, Phase 2), including the divisor-left visual
// order — the model keeps arithmetic notation only.

import type {
  DivisionConfig,
  DivisionStep,
  DivisionStepPhase,
  GeneratedProblem,
  GenerationOptions,
  GenerationResult,
  MathStep,
  OperationEngine,
  ProblemConfig,
  TerminalCarryFact,
} from './common';
import { digitRange, isValidDigitCount, normalizeRemainderMode, pairIsDuplicate, randomIntInclusive } from './common';

// Divisor digit count locked at launch (D14); widening later is a validation
// change here, not a migration.
const LAUNCH_DIVISOR_DIGITS = 1;

function divisionStep(cycle: number, phase: DivisionStepPhase, expected: number, place: number): DivisionStep {
  return { operation: 'division', expected, place, role: { kind: 'long-division' }, cycle, phase };
}

function buildDivisionSteps(dividend: number, divisor: number): readonly DivisionStep[] {
  const dividendDigits = Array.from(String(dividend), Number); // MSB first
  const totalDigits = dividendDigits.length;
  const steps: DivisionStep[] = [];
  let carriedDifference = 0;

  for (let cycle = 0; cycle < totalDigits; cycle += 1) {
    // Partial dividend: the leading digit alone in cycle 0, then the previous
    // difference shifted one place plus the next dividend digit. The assembled
    // partial dividend is converter rendering, never student entry (D2).
    const nextDigit = dividendDigits[cycle];
    const partialDividend = cycle === 0 ? nextDigit : carriedDifference * 10 + nextDigit;
    // Quotient digit 0–9, zeros always allowed (D11): a partial dividend below
    // the divisor yields quotient 0, product 0, difference = partial dividend.
    const quotientPlace = totalDigits - 1 - cycle;
    const quotientDigit = Math.floor(partialDividend / divisor);
    const product = quotientDigit * divisor;
    const difference = partialDividend - product;
    steps.push(
      divisionStep(cycle, 'quotient', quotientDigit, quotientPlace),
      divisionStep(cycle, 'product', product, quotientPlace),
      divisionStep(cycle, 'difference', difference, quotientPlace),
    );
    carriedDifference = difference;
    if (cycle < totalDigits - 1) {
      // Bring-down: the student enters the next dividend digit; its place is
      // the dividend digit's own place, one below the quotient place.
      steps.push(divisionStep(cycle, 'bring-down', dividendDigits[cycle + 1], quotientPlace - 1));
    }
  }

  return steps;
}

// Division produces no auto-placed terminal carries (the remainder is the final
// difference step's value; the quotient is never auto-placed).
const NO_TERMINAL_CARRIES: readonly TerminalCarryFact[] = [];

function assembleDivisionProblem(
  left: number,
  right: number,
  steps: readonly DivisionStep[] = buildDivisionSteps(left, right),
): GeneratedProblem {
  return {
    operation: 'division',
    left,
    right,
    result: Math.floor(left / right),
    model: { steps, terminalCarries: NO_TERMINAL_CARRIES },
  };
}

// Config constraints keep the established throw-and-retry pattern: generation
// relies on these throws to reject-and-retry candidate pairs.
function applyConfigConstraints(config: DivisionConfig, steps: readonly DivisionStep[]): void {
  const remainderMode = normalizeRemainderMode(config);
  // The final cycle's difference IS the remainder (D1) — enforce on the model
  // the student will actually see.
  const remainder = steps[steps.length - 1].expected;
  if (remainderMode === 'forbidden' && remainder !== 0) {
    throw new Error('Remainder forbidden but the division is inexact.');
  }
  if (remainderMode === 'required' && remainder === 0) {
    throw new Error('Required remainder mode but the division is exact.');
  }
}

export function validateDivisionConfig(config: DivisionConfig): string | null {
  if (!isValidDigitCount(config.leftDigits)) {
    return 'Dividend digit count must be between 1 and 4.';
  }
  if (!isValidDigitCount(config.rightDigits)) {
    return 'Divisor digit count must be between 1 and 4.';
  }
  // The launch lock also rejects a 0-digit divisor defensively (impossible by
  // construction otherwise: digit ranges exclude leading zeros).
  if (config.rightDigits !== LAUNCH_DIVISOR_DIGITS) {
    return 'Divisor must be 1 digit at launch.';
  }
  return null;
}

export function generateDivision(config: DivisionConfig, options: GenerationOptions = {}): GenerationResult {
  const validation = validateDivisionConfig(config);
  if (validation !== null) {
    return { ok: false, reason: validation };
  }
  const random = options.random ?? Math.random;
  const previousPair = options.previousPair;
  const maxAttempts = Math.max(options.maxAttempts ?? 150, 1);
  const dividendRange = digitRange(config.leftDigits);
  const divisorRange = digitRange(config.rightDigits);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    // Documented draw order — dividend then divisor, divisor range unclamped
    // (unlike subtraction's left-clamped draw); the golden operandRandom seam
    // mirrors it.
    const left = randomIntInclusive(dividendRange.min, dividendRange.max, random);
    const right = randomIntInclusive(divisorRange.min, divisorRange.max, random);
    if (right === 0) {
      // Defensive divisor-0 rejection — impossible by construction.
      continue;
    }
    if (pairIsDuplicate(previousPair, left, right)) {
      continue;
    }
    try {
      const steps = buildDivisionSteps(left, right);
      applyConfigConstraints(config, steps);
      return { ok: true, problem: assembleDivisionProblem(left, right, steps) };
    } catch {
      continue;
    }
  }

  return { ok: false, reason: 'No eligible division problem could be generated.' };
}

export const divisionEngine: OperationEngine = {
  operation: 'division',
  label: 'Division',
  // Inert metadata (D15): the long-div view draws the bracket as layout
  // structure and renders no operator line, so nothing displays this today.
  operatorSymbol: ':',
  // P1 provisional value: LayoutKind gains 'longDiv' in Phase 2, where this
  // declaration is replaced — not dual-pathed — with it. Nothing routes
  // division projection in Phase 1 (engine-isolation tests only).
  layoutKind: 'column',
  validateConfig: (config: ProblemConfig): string | null =>
    config.operation === 'division' ? validateDivisionConfig(config) : 'Unsupported operation.',
  defaultConfig: (): ProblemConfig => ({ operation: 'division', leftDigits: 2, rightDigits: 1 }),
  generate: (config: ProblemConfig, options?: GenerationOptions): GenerationResult => {
    if (config.operation !== 'division') {
      return { ok: false, reason: 'Unsupported operation.' };
    }
    return generateDivision(config, options);
  },
  buildSteps: (left: number, right: number): readonly MathStep[] => buildDivisionSteps(left, right),
  createProblem: (left: number, right: number): GeneratedProblem => assembleDivisionProblem(left, right),
  verifyArithmetic: (left: number, right: number, result: number): boolean =>
    right > 0 && result === Math.floor(left / right),
};