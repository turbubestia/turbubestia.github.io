// Long-division projection — the converter seam between the presentation-free
// step model and the longDiv-layout render snapshot (second family member).
//
// All placement knowledge for the long-division family lives here: bracket
// geometry, divisor rail cells, quotient-row alignment to dividend places,
// work-row layout (2n pre-laid-out rows per LD-13: product + merged
// partial-dividend row per non-final cycle, product + remainder row in the
// final cycle), partial-dividend assembly rendering (previous difference
// digits + the brought-down digit — mirroring the adjustedMinuend simulation's
// status in columnProjection.ts), subtraction operator-line facts (one bar per
// product row, LD-14), the cell-state emission discipline (skip = unused only;
// pending in-span cells are faint empties, LD-15), active-target placement per
// phase, and the remainder decoration's beside-quotient placement with
// completed-only timing and exact-division suppression (D12 — the view never
// sees an R0 case). Engines contribute facts only; the converter performs no
// arithmetic beyond measuring digit counts for geometry.
//
// Purity contract: projections are pure functions — repeated projections at the
// same cursor deep-equal, there is no hidden mutable state, and no caching that
// could desync from lifecycle progression.
//
// Step-slot mapping: the engine builds uniform MSB-first cycles (one per
// dividend digit, pinned by the locked-sequence tests), so each phase sits at a
// fixed slot within its cycle — quotient 4c, product 4c+1, difference 4c+2,
// bring-down 4c+3 (the final cycle omits bring-down). The converter consumes
// these facts positionally, exactly as the column converter slices phase-B
// steps. Place alignment uses the model's semantic `place` anchors, never
// display indices.

import type {
  DivisionStep,
  GeneratedProblem,
  LongDivisionWorkRow,
  LongDivisionWorkSnapshot,
  MatrixCell,
  OperatorLine,
  RenderSnapshot,
  RemainderDecoration,
} from './common';

// ─── Cell primitives (P4: the MatrixCell vocabulary is shared, re-declared locally) ─

const skipped = (): MatrixCell => ({ kind: 'skip' });
const empty = (active = false): MatrixCell => ({ kind: 'empty', active });
const value = (cellValue: number): MatrixCell => ({ kind: 'value', value: cellValue });

function blankRow(width: number): MatrixCell[] {
  return Array.from({ length: width }, skipped);
}

/**
 * Narrows a division problem's steps to the division union member. Only
 * division problems route here (the family map keys off the engine's layout
 * kind) and the division engine only builds division-member steps — the cast
 * is the mechanical family-discriminated-union narrowing (P6), not a runtime
 * concern.
 */
function divisionSteps(problem: GeneratedProblem): readonly DivisionStep[] {
  return problem.model.steps as readonly DivisionStep[];
}

/** Writes `digits` (MSB first) right-aligned so the last digit lands at `anchorPlace` and earlier digits extend leftward. */
function writePlaceAligned(
  row: MatrixCell[],
  digits: readonly number[],
  anchorPlace: number,
  cellAt: (digit: number, offsetFromMsb: number) => MatrixCell,
): void {
  digits.forEach((digit, offset) => {
    const place = anchorPlace + (digits.length - 1 - offset);
    const index = row.length - 1 - place;
    // Out-of-grid writes are skipped defensively (the locked geometry keeps
    // every value inside the dividend's width at launch).
    if (index >= 0 && index < row.length) {
      row[index] = cellAt(digit, offset);
    }
  });
}

/**
 * One work row: cells for a step's entered value, right-aligned to its anchor
 * place. Cell-state discipline (LD-15): resolved spans emit values; the active
 * step emits faint empties at leading digits with `empty(true)` at the value's
 * ones-place anchor; pending spans emit faint empties across the model-known
 * span (rows are pre-laid-out from cursor 0, LD-13); unused positions stay
 * `skip`.
 */
function valueRow(
  kind: LongDivisionWorkRow['kind'],
  step: DivisionStep,
  stepIndex: number,
  anchorPlace: number,
  width: number,
  cursor: number,
): LongDivisionWorkRow {
  const row = blankRow(width);
  const digits = Array.from(String(step.expected), Number);
  const resolved = stepIndex < cursor;
  const active = stepIndex === cursor;
  writePlaceAligned(row, digits, anchorPlace, (digit, offset) => {
    if (resolved) return value(digit);
    if (!active) return empty();
    // Active: exactly one target — the value's ones-place anchor cell.
    return offset === digits.length - 1 ? empty(true) : empty();
  });
  return { kind, cycle: step.cycle, cells: row };
}

/**
 * Merged partial-dividend row (non-final cycles): the assembled partial
 * dividend — the previous difference's digits followed by the brought-down
 * digit, right-aligned to the brought-down digit's place. The difference step
 * has no standalone row; its digits render only inside this row (LD-13). The
 * assembly is converter placement knowledge (D2: the assembled partial dividend
 * is rendered, never entered). Cell states follow LD-15: resolved digits are
 * values; the active step's ones-place anchor is the single `empty(true)` and
 * an active multi-digit value's leading digits stay faint; pending digits —
 * difference or brought-down — are faint empties at their model-known places.
 */
function partialDividendRow(
  differenceStep: DivisionStep,
  differenceStepIndex: number,
  bringDownStep: DivisionStep,
  bringDownStepIndex: number,
  anchorPlace: number,
  width: number,
  cursor: number,
): LongDivisionWorkRow {
  const row = blankRow(width);
  const differenceDigits = String(differenceStep.expected).length;
  const assembly = Array.from(`${differenceStep.expected}${bringDownStep.expected}`, Number);
  const lastOffset = assembly.length - 1;
  writePlaceAligned(row, assembly, anchorPlace, (digit, offset) => {
    if (offset === lastOffset) {
      // The brought-down digit cell is driven by the bring-down step.
      if (bringDownStepIndex < cursor) return value(digit);
      return bringDownStepIndex === cursor ? empty(true) : empty();
    }
    // The difference digits are driven by the difference step.
    if (differenceStepIndex < cursor) return value(digit);
    if (differenceStepIndex !== cursor) return empty();
    // Active difference: exactly one target — the value's ones-place anchor.
    return offset === differenceDigits - 1 ? empty(true) : empty();
  });
  return { kind: 'partial-dividend', cycle: bringDownStep.cycle, cells: row };
}

function remainderDecorationOf(steps: readonly DivisionStep[], complete: boolean): RemainderDecoration | null {
  if (!complete) return null;
  // The final cycle's difference IS the remainder (D1); the decoration appears
  // only when it is positive — exact divisions render no marker at all (D12).
  const remainder = steps[steps.length - 1].expected;
  return remainder > 0 ? { value: remainder, placement: 'quotient-row' } : null;
}

export function projectLongDivisionSnapshot(
  problem: GeneratedProblem,
  cursor: number,
): LongDivisionWorkSnapshot {
  const steps = divisionSteps(problem);
  const total = steps.length;
  const complete = cursor >= total;
  const activeStep = complete ? null : steps[cursor];

  const dividendDigits = Array.from(String(problem.left), Number); // MSB first
  const width = dividendDigits.length;

  // Quotient row: one cell per dividend-digit position, MSB-first, aligned above
  // the dividend. Cycle i's quotient step sits at slot 4i; zeros render as
  // written (D11). Pending positions show inactive slots, as the column
  // family's answer row does.
  const quotientRow = Array.from({ length: width }, (_, cycle) => {
    const quotientStepIndex = cycle * 4;
    return quotientStepIndex < cursor
      ? value(steps[quotientStepIndex].expected)
      : empty(quotientStepIndex === cursor);
  });

  // Dividend row: static resolved digits inside the bracket — never mutated by
  // partial-dividend assembly (D8).
  const dividendRow = dividendDigits.map((digit) => value(digit));

  // Divisor rail: always-resolved digits on the left bracket rail, never active.
  const divisorRail = Array.from(String(problem.right), Number).map((digit) => value(digit));

  // Work rows below the bar — 2 per dividend digit, pre-laid-out from cursor 0
  // (LD-13): a product row plus the merged partial-dividend row per non-final
  // cycle, and a product row plus the standalone difference (remainder) row in
  // the final cycle. Each product row is followed by a subtraction operator
  // line (LD-14); the step sequence itself is unchanged (P10).
  const workRows: LongDivisionWorkRow[] = [];
  const operatorLines: OperatorLine[] = [];
  for (let cycle = 0; cycle < width; cycle += 1) {
    const quotientPlace = width - 1 - cycle;
    workRows.push(valueRow('product', steps[cycle * 4 + 1], cycle * 4 + 1, quotientPlace, width, cursor));
    operatorLines.push({ afterRow: workRows.length - 1, operation: 'subtraction' });
    if (cycle < width - 1) {
      workRows.push(
        partialDividendRow(
          steps[cycle * 4 + 2],
          cycle * 4 + 2,
          steps[cycle * 4 + 3],
          cycle * 4 + 3,
          quotientPlace - 1,
          width,
          cursor,
        ),
      );
    } else {
      workRows.push(valueRow('difference', steps[cycle * 4 + 2], cycle * 4 + 2, quotientPlace, width, cursor));
    }
  }

  return {
    layout: 'longDiv',
    stepIndex: complete ? null : cursor,
    problemOperation: problem.operation,
    stepOperation: activeStep?.operation ?? null,
    expected: activeStep?.expected ?? null,
    divisorRail,
    quotientRow,
    dividendRow,
    workRows,
    operatorLines,
    remainderDecoration: remainderDecorationOf(steps, complete),
  };
}

// ─── Converter-output validation (the geometry half, mirroring the column family) ──

/**
 * Validates one projected long-division snapshot against its problem: identity
 * and layout match, quotient/dividend rows shaped to the dividend's digit
 * count, work-row geometry plus the 2n row structure and kind sequence (LD-13)
 * and the operator-line agreement (LD-14), progression shape (active snapshots
 * carry step facts and exactly one active target; the terminal is complete),
 * divisor rail and quotient-text consistency on the terminal, and decoration
 * shape (the engine formula owns remainder correctness — this checks shape and
 * model-fact traceability, never arithmetic). Returns the first violation
 * reason, or null when well-formed.
 */
export function validateLongDivisionSnapshot(
  problem: GeneratedProblem,
  snapshot: RenderSnapshot,
  cursor: number,
): string | null {
  if (snapshot.layout !== 'longDiv') return 'layout mismatch';
  const total = problem.model.steps.length;
  const complete = cursor >= total;
  const dividendDigits = String(problem.left).length;

  if (snapshot.problemOperation !== problem.operation) return 'operation mismatch';
  if (snapshot.quotientRow.length !== dividendDigits) return 'quotient row does not match the dividend shape';
  if (snapshot.dividendRow.length !== dividendDigits) return 'dividend row does not match the dividend shape';
  if (snapshot.workRows.some((row) => row.cells.length === 0 || row.cells.length > dividendDigits)) {
    return 'work row geometry inconsistent';
  }

  // Row structure (LD-13): exactly 2 rows per dividend digit, in algorithm
  // order — product, partial-dividend × (n − 1), product, difference.
  if (snapshot.workRows.length !== 2 * dividendDigits) {
    return 'work row count does not match the dividend shape';
  }
  for (let index = 0; index < snapshot.workRows.length; index += 1) {
    const isLast = index === snapshot.workRows.length - 1;
    const expectedKind = index % 2 === 0 ? 'product' : isLast ? 'difference' : 'partial-dividend';
    if (snapshot.workRows[index].kind !== expectedKind) return 'work row kind sequence inconsistent';
  }

  // Operator-line agreement (LD-14): one subtraction bar per product row, each
  // afterRow in bounds and landing on its product row.
  if (snapshot.operatorLines.length !== dividendDigits) {
    return 'operator line count does not match the product rows';
  }
  for (const line of snapshot.operatorLines) {
    if (line.afterRow < 0 || line.afterRow >= snapshot.workRows.length) return 'operator line out of bounds';
    if (snapshot.workRows[line.afterRow].kind !== 'product') return 'operator line does not follow a product row';
    if (line.operation !== 'subtraction') return 'operator line operation mismatch';
  }
  for (let index = 0; index < snapshot.workRows.length; index += 1) {
    if (
      snapshot.workRows[index].kind === 'product' &&
      !snapshot.operatorLines.some((line) => line.afterRow === index)
    ) {
      return 'product row missing its operator line';
    }
  }

  const allCells: readonly MatrixCell[] = [
    ...snapshot.divisorRail,
    ...snapshot.quotientRow,
    ...snapshot.dividendRow,
    ...snapshot.workRows.flatMap((row) => row.cells),
  ];
  const activeCount = allCells.filter((cell) => cell.kind === 'empty' && cell.active).length;

  if (!complete) {
    if (snapshot.stepIndex !== cursor) return 'step index does not match cursor';
    if (snapshot.stepOperation === null || snapshot.expected === null) return 'missing active step facts';
    if (snapshot.remainderDecoration !== null) return 'decoration rendered mid-work';
    if (activeCount !== 1) return 'snapshot must carry exactly one active target';
    return null;
  }

  if (snapshot.stepIndex !== null || snapshot.stepOperation !== null || snapshot.expected !== null) {
    return 'terminal snapshot carries step facts';
  }
  if (allCells.some((cell) => cell.kind === 'empty')) return 'terminal snapshot has unresolved cells';

  const railText = snapshot.divisorRail.map((cell) => (cell.kind === 'value' ? String(cell.value) : '')).join('');
  if (Number(railText) !== problem.right) return 'divisor rail does not match the divisor';
  const quotientText = snapshot.quotientRow.map((cell) => (cell.kind === 'value' ? String(cell.value) : '')).join('');
  // Numeric comparison: leading-zero quotient text like "032" still passes (D11).
  if (Number(quotientText) !== problem.result) return 'quotient text does not match result';

  if (snapshot.remainderDecoration !== null) {
    if (!Number.isInteger(snapshot.remainderDecoration.value)) return 'remainder decoration is malformed';
    // Shape/traceability: the decoration carries the model's final-difference fact.
    if (snapshot.remainderDecoration.value !== problem.model.steps[total - 1].expected) {
      return 'remainder decoration does not match the final difference';
    }
  }
  return null;
}