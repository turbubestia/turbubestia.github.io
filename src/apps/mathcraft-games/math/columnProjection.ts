// Column-family projection — the converter seam between the presentation-free
// step model and column-layout render snapshots (MOR-03/MOR-10).
//
// All placement knowledge for the column family lives here: column widths,
// carry-row presence/placement, partial-product row structure, operator-line
// positions, adjusted-minuend regrouping rendering, terminal-carry
// auto-placement rules, and converter-output geometry validation. Engines
// contribute facts only; the converter performs no arithmetic beyond measuring
// operand/result digit counts for display geometry.
//
// Purity contract: projections are pure functions — repeated projections at the
// same cursor deep-equal, there is no hidden mutable state, and no caching that
// could desync from lifecycle progression.
//
// Terminal-carry placement rule (uniform across the family): an auto-placed
// terminal cell is active exactly at the cursor of the step that produced it
// and resolves to its value once the cursor moves past that step.

import type {
  ColumnStep,
  ColumnWorkSnapshot,
  GeneratedProblem,
  LayoutKind,
  MatrixCell,
  OperationType,
  OperatorLine,
  RenderSnapshot,
  RowType,
  StepModel,
  TerminalCarryFact,
} from './common';
import { OPERATION_ENGINES } from './registry';
import { projectLongDivisionSnapshot, validateLongDivisionSnapshot } from './longDivisionProjection';

// ─── Cell/row primitives (migrated from the retired layout builders) ─────────

const skipped = (): MatrixCell => ({ kind: 'skip' });
const empty = (active = false): MatrixCell => ({ kind: 'empty', active });
const value = (cellValue: number): MatrixCell => ({ kind: 'value', value: cellValue });

function blankRow(columns: number): MatrixCell[] {
  return Array.from({ length: columns }, skipped);
}

function operandRow(operand: number, columns: number): MatrixCell[] {
  const digits = Array.from(String(operand), Number);
  const row = blankRow(columns);
  const padding = columns - digits.length;
  digits.forEach((digit, index) => {
    row[padding + index] = value(digit);
  });
  return row;
}

function digitsAsCells(digitsLsdFirst: readonly number[], columns: number): MatrixCell[] {
  const row = blankRow(columns);
  digitsLsdFirst.forEach((digit, offset) => {
    const column = columns - 1 - offset;
    if (column >= 0) row[column] = value(digit);
  });
  return row;
}

/** Display column for a semantic place-value anchor (right-aligned matrix). */
function columnOf(place: number, columns: number): number {
  return columns - 1 - place;
}

/**
 * Narrows a column-family problem's steps to the column union member. The
 * family guard in projectColumnSnapshot has already excluded division, and the
 * column engines only build column-member steps — this is the mechanical
 * family-discriminated-union narrowing (P6), not a runtime concern.
 */
function columnSteps(model: StepModel): readonly ColumnStep[] {
  return model.steps as readonly ColumnStep[];
}

/** Step-cell state: resolved value past the cursor, active placeholder on it. */
function stepCell(step: ColumnStep, stepIndex: number, cursor: number): MatrixCell {
  return stepIndex < cursor ? value(step.writtenDigit) : empty(stepIndex === cursor);
}

/** Carry-cell state for an interior carry (callers guard carryOut > 0). */
function carryCell(step: ColumnStep, stepIndex: number, cursor: number): MatrixCell {
  return stepIndex < cursor ? value(step.carryOut) : empty(stepIndex === cursor);
}

function writeStepCell(
  row: MatrixCell[],
  step: ColumnStep,
  stepIndex: number,
  cursor: number,
  column: number,
): void {
  if (column < 0 || column >= row.length) return;
  row[column] = stepCell(step, stepIndex, cursor);
}

/** Index of the step whose final carry auto-placed `fact` (never a display index). */
function terminalSourceIndex(fact: TerminalCarryFact, steps: readonly ColumnStep[]): number {
  if (fact.kind === 'answer') {
    // Answer-row terminals always come from the problem's final step
    // (last addition column / last partial-product sum column).
    return steps.length - 1;
  }
  return steps.findIndex(
    (step) =>
      step.role.kind === 'partial-product' &&
      step.role.partialIndex === fact.partialIndex &&
      step.role.lastInPartial,
  );
}

/**
 * Places an auto-placed terminal carry from its model fact. Off-matrix columns
 * are skipped — matching the pre-refactor builders' visible behavior (their
 * off-matrix writes landed on non-index properties and never rendered).
 */
function writeTerminalCarry(
  row: MatrixCell[],
  fact: TerminalCarryFact,
  sourceIndex: number,
  columns: number,
  cursor: number,
): void {
  const column = columnOf(fact.place, columns);
  if (column < 0 || column >= row.length) return;
  row[column] = cursor > sourceIndex ? value(fact.value) : empty(cursor === sourceIndex);
}

function assembleSnapshot(
  problem: GeneratedProblem,
  model: StepModel,
  cursor: number,
  rowTypes: RowType[],
  rows: MatrixCell[][],
  operatorLines: OperatorLine[],
): ColumnWorkSnapshot {
  const complete = cursor >= model.steps.length;
  const activeStep = complete ? null : model.steps[cursor];
  return {
    layout: 'column',
    stepIndex: complete ? null : cursor,
    problemOperation: problem.operation,
    stepOperation: activeStep?.operation ?? null,
    operandCount: 2,
    expected: activeStep?.expected ?? null,
    rowTypes,
    problemMatrix: rows,
    operatorLines,
  };
}

// ─── Addition projection ──────────────────────────────────────────────────────

function projectAdditionColumn(
  problem: GeneratedProblem,
  model: StepModel,
  cursor: number,
): ColumnWorkSnapshot {
  const { terminalCarries } = model;
  const steps = columnSteps(model);
  const total = steps.length;
  const answerTerminal = terminalCarries.find((fact) => fact.kind === 'answer');
  const columns =
    Math.max(String(problem.left).length, String(problem.right).length) +
    (answerTerminal !== undefined ? 1 : 0);
  // The final step's carry is auto-placed as the leading digit, never a carry-row cell.
  const autoPlacedSource = answerTerminal !== undefined ? total - 1 : -1;

  const rowTypes: RowType[] = ['number', 'number'];
  const rows: MatrixCell[][] = [operandRow(problem.left, columns), operandRow(problem.right, columns)];
  const operatorLines: OperatorLine[] = [{ afterRow: 1, operation: 'addition' }];

  const hasCarryRow = steps.some((step, index) => step.carryOut > 0 && index !== autoPlacedSource);
  if (hasCarryRow) {
    const carryRow = blankRow(columns);
    for (let stepIndex = 0; stepIndex < total; stepIndex += 1) {
      const step = steps[stepIndex];
      if (step.carryOut === 0 || stepIndex === autoPlacedSource) continue;
      // Carries align to the destination place (one above their producing place).
      carryRow[columnOf(step.place + 1, columns)] = carryCell(step, stepIndex, cursor);
    }
    rowTypes.push('carry');
    rows.push(carryRow);
  }

  const answerRow = blankRow(columns);
  for (let stepIndex = 0; stepIndex < total; stepIndex += 1) {
    const step = steps[stepIndex];
    answerRow[columnOf(step.place, columns)] = stepCell(step, stepIndex, cursor);
  }
  if (answerTerminal !== undefined) {
    writeTerminalCarry(answerRow, answerTerminal, autoPlacedSource, columns, cursor);
  }
  rowTypes.push('number');
  rows.push(answerRow);

  return assembleSnapshot(problem, model, cursor, rowTypes, rows, operatorLines);
}

// ─── Subtraction projection ───────────────────────────────────────────────────

/**
 * Rebuilds the regrouped minuend for the written-work rendering: each resolved
 * column whose adjusted digit falls below the subtrahend digit takes 1 from the
 * next non-zero place above, turning intervening places into 9s and adding 10
 * to the borrowing place. Terminal snapshots skip this and restore the original
 * operands for review.
 *
 * This is the classic written-algorithm simulation (migrated verbatim from the
 * retired layout builders — the converter owns regrouping rendering). It is
 * deliberately NOT driven by the steps' `borrow` facts: a chain borrow through
 * zero places sets an intermediate place to 9, absorbing later columns' raw
 * deficits, so per-column borrow flags and display adjustments diverge on
 * chains (e.g. 100 − 1). The borrow facts remain the model's arithmetic
 * regrouping semantics (they drive borrow-mode enforcement); this simulation
 * is placement knowledge and lives here.
 */
function adjustedMinuend(problem: GeneratedProblem, resolvedCount: number): number[] {
  const adjusted = Array.from(String(problem.left), Number).reverse();
  const subtrahend = Array.from(String(problem.right), Number).reverse();

  for (let column = 0; column < resolvedCount; column += 1) {
    if (adjusted[column] >= (subtrahend[column] ?? 0)) continue;
    let source = column + 1;
    while (adjusted[source] === 0) source += 1;
    adjusted[source] -= 1;
    for (let intermediate = source - 1; intermediate > column; intermediate -= 1) {
      adjusted[intermediate] = 9;
    }
    adjusted[column] += 10;
  }

  return adjusted;
}

function projectSubtractionColumn(
  problem: GeneratedProblem,
  model: StepModel,
  cursor: number,
): ColumnWorkSnapshot {
  const steps = columnSteps(model);
  const total = steps.length;
  const complete = cursor >= total;
  const columns = Math.max(String(problem.left).length, String(problem.right).length);

  // Intermediate snapshots show the regrouping; the completed snapshot restores
  // the original minuend so the student can review the whole problem.
  const minuend = complete
    ? Array.from(String(problem.left), Number).reverse()
    : adjustedMinuend(problem, cursor);

  const answerRow = blankRow(columns);
  for (let stepIndex = 0; stepIndex < total; stepIndex += 1) {
    const step = steps[stepIndex];
    answerRow[columnOf(step.place, columns)] = stepCell(step, stepIndex, cursor);
  }

  const rowTypes: RowType[] = ['number', 'number', 'number'];
  const rows: MatrixCell[][] = [
    digitsAsCells(minuend, columns),
    operandRow(problem.right, columns),
    answerRow,
  ];
  const operatorLines: OperatorLine[] = [{ afterRow: 1, operation: 'subtraction' }];

  return assembleSnapshot(problem, model, cursor, rowTypes, rows, operatorLines);
}

// ─── Multiplication projection ────────────────────────────────────────────────

function projectMultiplicationColumn(
  problem: GeneratedProblem,
  model: StepModel,
  cursor: number,
): ColumnWorkSnapshot {
  const { terminalCarries } = model;
  const steps = columnSteps(model);
  const total = steps.length;
  const leftLength = String(problem.left).length;
  const rightLength = String(problem.right).length;
  const phaseACount = leftLength * rightLength;
  const columns = String(problem.result).length;
  const hasPartialProducts = rightLength > 1;

  // A partial product needs a carry row when any of its interior (non-final)
  // steps produces a carry.
  const partialProductCarries: boolean[] = [];
  for (let rightIndex = 0; rightIndex < rightLength; rightIndex += 1) {
    partialProductCarries.push(
      steps.some(
        (step) =>
          step.role.kind === 'partial-product' &&
          step.role.partialIndex === rightIndex &&
          !step.role.lastInPartial &&
          step.carryOut > 0,
      ),
    );
  }

  const sumSteps = steps.slice(phaseACount);
  // The final sum column's carry is auto-placed on the answer row, not a sum-carry cell.
  const hasSumCarryRow =
    hasPartialProducts && sumSteps.some((step, index) => step.carryOut > 0 && index !== sumSteps.length - 1);

  const rowTypes: RowType[] = ['number', 'number'];
  const rows: MatrixCell[][] = [operandRow(problem.left, columns), operandRow(problem.right, columns)];
  const operatorLines: OperatorLine[] = [{ afterRow: 1, operation: 'multiplication' }];
  const partialRows: { numberRow: number; carryRow: number | null }[] = [];

  if (hasPartialProducts) {
    for (let rightIndex = 0; rightIndex < rightLength; rightIndex += 1) {
      let carryRow: number | null = null;
      if (partialProductCarries[rightIndex]) {
        carryRow = rows.length;
        rowTypes.push('carry');
        rows.push(blankRow(columns));
      }
      const numberRow = rows.length;
      rowTypes.push('number');
      rows.push(blankRow(columns));
      partialRows.push({ numberRow, carryRow });
    }
    operatorLines.push({ afterRow: rows.length - 1, operation: 'addition' });
  }

  let sumCarryRow: number | null = null;
  if (hasSumCarryRow) {
    sumCarryRow = rows.length;
    rowTypes.push('carry');
    rows.push(blankRow(columns));
  }
  let singleProductCarryRow: number | null = null;
  if (
    !hasPartialProducts &&
    steps.some((step) => step.role.kind === 'partial-product' && !step.role.lastInPartial && step.carryOut > 0)
  ) {
    singleProductCarryRow = rows.length;
    rowTypes.push('carry');
    rows.push(blankRow(columns));
  }
  const answerRowIndex = rows.length;
  rowTypes.push('number');
  rows.push(blankRow(columns));

  if (hasPartialProducts) {
    for (let rightIndex = 0; rightIndex < rightLength; rightIndex += 1) {
      const { numberRow, carryRow } = partialRows[rightIndex];
      for (let leftIndex = 0; leftIndex < leftLength; leftIndex += 1) {
        const stepIndex = rightIndex * leftLength + leftIndex;
        const step = steps[stepIndex];
        const resultColumn = columnOf(step.place, columns);
        writeStepCell(rows[numberRow], step, stepIndex, cursor, resultColumn);

        // Completed partial products keep their resolved work; the active one
        // shows its in-progress carries until the next partial begins. The
        // partial's final carry is auto-placed from model facts instead.
        const partialProductIsActive = cursor < (rightIndex + 1) * leftLength || cursor === total;
        const isLastInPartial = step.role.kind === 'partial-product' && step.role.lastInPartial;
        if (carryRow !== null && partialProductIsActive && !isLastInPartial && step.carryOut > 0) {
          rows[carryRow][resultColumn - 1] = carryCell(step, stepIndex, cursor);
        }
      }
    }

    for (let sumIndex = 0; sumIndex < sumSteps.length; sumIndex += 1) {
      const stepIndex = phaseACount + sumIndex;
      const step = sumSteps[sumIndex];
      const resultColumn = columnOf(step.place, columns);
      writeStepCell(rows[answerRowIndex], step, stepIndex, cursor, resultColumn);
      if (sumCarryRow !== null && sumIndex < sumSteps.length - 1 && step.carryOut > 0) {
        rows[sumCarryRow][resultColumn - 1] = carryCell(step, stepIndex, cursor);
      }
    }
  } else {
    for (let leftIndex = 0; leftIndex < leftLength; leftIndex += 1) {
      const step = steps[leftIndex];
      const resultColumn = columnOf(step.place, columns);
      writeStepCell(rows[answerRowIndex], step, leftIndex, cursor, resultColumn);
      const isLastInPartial = step.role.kind === 'partial-product' && step.role.lastInPartial;
      if (singleProductCarryRow !== null && !isLastInPartial && step.carryOut > 0) {
        rows[singleProductCarryRow][resultColumn - 1] = carryCell(step, leftIndex, cursor);
      }
    }
  }

  // Auto-placed terminal carries (model facts), placed after all step cells.
  // Terminals never collide with step cells: each occupies the place one above
  // its source step, which no step writes.
  for (const fact of terminalCarries) {
    const sourceIndex = terminalSourceIndex(fact, steps);
    let row: MatrixCell[];
    if (fact.kind === 'answer') {
      row = rows[answerRowIndex];
    } else {
      // Single-row problems have no partial-product rows; their terminal lands
      // on the answer row like an addition's leading digit.
      row = hasPartialProducts ? rows[partialRows[fact.partialIndex].numberRow] : rows[answerRowIndex];
    }
    writeTerminalCarry(row, fact, sourceIndex, columns, cursor);
  }

  return assembleSnapshot(problem, model, cursor, rowTypes, rows, operatorLines);
}

// ─── Family routing ───────────────────────────────────────────────────────────

type ColumnProjector = (problem: GeneratedProblem, model: StepModel, cursor: number) => ColumnWorkSnapshot;

// Family-internal arrangement: the column family shares one layout grammar,
// but +/−/× arrange their written work differently (carry rows, partial-product
// blocks, regrouped minuends) — those arrangements are placement knowledge this
// converter owns. Family selection itself happens by layout kind in
// FAMILY_PROJECTORS, never by operation. The re-keyed map makes the column
// family explicitly claim NO division: a fourth family's problems must never
// reach these projectors.
const COLUMN_PROJECTORS: Record<Exclude<OperationType, 'division'>, ColumnProjector> = {
  addition: projectAdditionColumn,
  subtraction: projectSubtractionColumn,
  multiplication: projectMultiplicationColumn,
};

export function projectColumnSnapshot(problem: GeneratedProblem, cursor: number): ColumnWorkSnapshot {
  // Loud failure for a mis-routed division problem: the re-keyed map has no
  // division entry, so projecting one through the column family would be
  // silently wrong — refuse instead.
  if (problem.operation === 'division') {
    throw new Error('Division problems never project through the column family.');
  }
  const projector = COLUMN_PROJECTORS[problem.operation];
  return projector(problem, problem.model, cursor);
}

export type SnapshotProjector = (problem: GeneratedProblem, cursor: number) => RenderSnapshot;

/** Exhaustive family map: a new layout kind without a converter fails the build. */
const FAMILY_PROJECTORS: Record<LayoutKind, SnapshotProjector> = {
  column: projectColumnSnapshot,
  longDiv: projectLongDivisionSnapshot,
};

/**
 * Projects the render snapshot at `cursor` for any problem, routing through the
 * problem engine's declared layout kind (view metadata via the registry).
 * Pure and lazy: nothing is cached between calls.
 */
export function projectSnapshot(problem: GeneratedProblem, cursor: number): RenderSnapshot {
  const layoutKind = OPERATION_ENGINES[problem.operation].layoutKind;
  return FAMILY_PROJECTORS[layoutKind](problem, cursor);
}

// ─── Converter-output validation (the MOR-10 geometry half) ──────────────────

/**
 * Validates one projected column snapshot against its problem: matrix
 * rectangularity, operator-line bounds, progression shape (active snapshots
 * carry step facts and an active target; the terminal is complete), and
 * final-answer text consistency with the problem result. Returns the first
 * violation reason, or null when well-formed. Engines own the arithmetic
 * formula concern (`verifyArithmetic`); this function owns render geometry.
 */
export function validateColumnSnapshot(
  problem: GeneratedProblem,
  snapshot: RenderSnapshot,
  cursor: number,
): string | null {
  if (snapshot.layout !== 'column') return 'layout mismatch';
  const total = problem.model.steps.length;
  const complete = cursor >= total;

  if (snapshot.problemOperation !== problem.operation) return 'operation mismatch';
  if (snapshot.operandCount !== 2) return 'operand count mismatch';

  const width = snapshot.problemMatrix[0]?.length ?? 0;
  if (
    snapshot.rowTypes.length !== snapshot.problemMatrix.length ||
    width === 0 ||
    snapshot.problemMatrix.some((row) => row.length !== width)
  ) {
    return 'matrix is not rectangular';
  }

  // Operator lines sit between work rows, never after the final answer row.
  if (
    snapshot.operatorLines.some(
      (line) => line.afterRow < 0 || line.afterRow >= snapshot.problemMatrix.length - 1,
    )
  ) {
    return 'operator line out of bounds';
  }

  if (!complete) {
    if (snapshot.stepIndex !== cursor) return 'step index does not match cursor';
    if (snapshot.stepOperation === null || snapshot.expected === null) return 'missing active step facts';
    if (!snapshot.problemMatrix.flat().some((cell) => cell.kind === 'empty' && cell.active)) {
      return 'no active target rendered';
    }
    return null;
  }

  if (snapshot.stepIndex !== null || snapshot.stepOperation !== null || snapshot.expected !== null) {
    return 'terminal snapshot carries step facts';
  }
  if (snapshot.problemMatrix.some((row) => row.some((cell) => cell.kind === 'empty'))) {
    return 'terminal snapshot has unresolved cells';
  }

  const answerRowIndex = snapshot.rowTypes.lastIndexOf('number');
  const answerRow = snapshot.problemMatrix[answerRowIndex];
  if (answerRow === undefined) return 'no answer row';
  const answerText = answerRow.map((cell) => (cell.kind === 'value' ? String(cell.value) : '')).join('');
  if (Number(answerText) !== problem.result) return 'answer text does not match result';
  return null;
}

type SnapshotValidator = (problem: GeneratedProblem, snapshot: RenderSnapshot, cursor: number) => string | null;

/** Exhaustive family map mirroring FAMILY_PROJECTORS: every layout kind validates. */
const FAMILY_VALIDATORS: Record<LayoutKind, SnapshotValidator> = {
  column: validateColumnSnapshot,
  longDiv: validateLongDivisionSnapshot,
};

/** Family-routed geometry validation for a projected snapshot (mirrors projectSnapshot). */
export function validateSnapshot(problem: GeneratedProblem, snapshot: RenderSnapshot, cursor: number): string | null {
  const layoutKind = OPERATION_ENGINES[problem.operation].layoutKind;
  return FAMILY_VALIDATORS[layoutKind](problem, snapshot, cursor);
}