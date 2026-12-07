// Long-division projection — the converter seam between the presentation-free
// step model and the longDiv-layout render snapshot (second family member).
//
// All placement knowledge for the long-division family lives here: bracket
// geometry, divisor rail cells, quotient-row alignment to dividend places,
// work-row layout (product/difference rows per cycle), bring-down assembly
// rendering (previous difference digits + the brought-down digit forming the
// partial dividend — mirroring the adjustedMinuend simulation's status in
// columnProjection.ts), active-target placement per phase, and the remainder
// decoration's completed-only timing with exact-division suppression (D12 —
// the view never sees an R0 case). Engines contribute facts only; the converter
// performs no arithmetic beyond measuring digit counts for geometry.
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

/** One work row: cells for a step's entered value, right-aligned to its anchor place. */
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
  if (resolved || active) {
    writePlaceAligned(row, digits, anchorPlace, (digit, offset) => {
      if (resolved) return value(digit);
      // Active: exactly one target — the value's ones-place anchor cell.
      return offset === digits.length - 1 ? empty(true) : skipped();
    });
  }
  return { kind, cycle: step.cycle, cells: row };
}

/**
 * Bring-down row: the assembled partial dividend — the previous difference's
 * digits followed by the brought-down digit, right-aligned to the brought-down
 * digit's place. The assembly is converter placement knowledge (D2: the
 * assembled partial dividend is rendered, never entered).
 */
function bringDownRow(
  differenceStep: DivisionStep,
  differenceStepIndex: number,
  bringDownStep: DivisionStep,
  bringDownStepIndex: number,
  anchorPlace: number,
  width: number,
  cursor: number,
): LongDivisionWorkRow {
  const row = blankRow(width);
  const assembly = Array.from(`${differenceStep.expected}${bringDownStep.expected}`, Number);
  const lastOffset = assembly.length - 1;
  writePlaceAligned(row, assembly, anchorPlace, (digit, offset) => {
    if (offset === lastOffset) {
      // The brought-down digit cell is driven by the bring-down step.
      return bringDownStepIndex < cursor
        ? value(digit)
        : bringDownStepIndex === cursor
          ? empty(true)
          : skipped();
    }
    // The difference digits are driven by the difference step.
    return differenceStepIndex < cursor ? value(digit) : skipped();
  });
  return { kind: 'bring-down', cycle: bringDownStep.cycle, cells: row };
}

function remainderDecorationOf(steps: readonly DivisionStep[], complete: boolean): RemainderDecoration | null {
  if (!complete) return null;
  // The final cycle's difference IS the remainder (D1); the decoration appears
  // only when it is positive — exact divisions render no marker at all (D12).
  const remainder = steps[steps.length - 1].expected;
  return remainder > 0 ? { value: remainder, placement: 'header' } : null;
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

  // Work rows below the bar, in step order: product and difference per cycle,
  // plus the bring-down assembly for every non-final cycle.
  const workRows: LongDivisionWorkRow[] = [];
  for (let cycle = 0; cycle < width; cycle += 1) {
    const quotientPlace = width - 1 - cycle;
    workRows.push(valueRow('product', steps[cycle * 4 + 1], cycle * 4 + 1, quotientPlace, width, cursor));
    workRows.push(valueRow('difference', steps[cycle * 4 + 2], cycle * 4 + 2, quotientPlace, width, cursor));
    if (cycle < width - 1) {
      workRows.push(
        bringDownRow(
          steps[cycle * 4 + 2],
          cycle * 4 + 2,
          steps[cycle * 4 + 3],
          cycle * 4 + 3,
          quotientPlace - 1,
          width,
          cursor,
        ),
      );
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
    remainderDecoration: remainderDecorationOf(steps, complete),
  };
}

// ─── Converter-output validation (the geometry half, mirroring the column family) ──

/**
 * Validates one projected long-division snapshot against its problem: identity
 * and layout match, quotient/dividend rows shaped to the dividend's digit
 * count, work-row geometry, progression shape (active snapshots carry step
 * facts and exactly one active target; the terminal is complete), divisor rail
 * and quotient-text consistency on the terminal, and decoration shape (the
 * engine formula owns remainder correctness — this checks shape and model-fact
 * traceability, never arithmetic). Returns the first violation reason, or null
 * when well-formed.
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