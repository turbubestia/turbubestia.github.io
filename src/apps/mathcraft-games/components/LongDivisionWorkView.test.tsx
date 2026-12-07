// @vitest-environment jsdom
// Long-division work view tests: the view renders snapshot facts only. Every
// assertion is driven by projected snapshot data (divisor rail, quotient row,
// pre-laid-out work rows, operator-line facts, decoration, active targets) —
// never recomputed arithmetic. The × quotient-row chrome (LD-16) is the
// single blessed static view decoration; it is asserted present in the DOM and
// absent from every snapshot field.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { LongDivisionWorkSnapshot, MatrixCell, RenderSnapshot } from '../math';
import { divisionEngine } from '../math/division';
import { OPERATION_ENGINES } from '../math/registry';
import { projectSnapshot } from '../math/columnProjection';
import { LongDivisionWorkView } from './LongDivisionWorkView';

/** Long-div family: projectSnapshot routes by layout kind; narrow to the member. */
function longDivOf(snapshot: RenderSnapshot): LongDivisionWorkSnapshot {
  if (snapshot.layout !== 'longDiv') {
    throw new Error(`expected a longDiv snapshot, got ${snapshot.layout}`);
  }
  return snapshot;
}

/** Project one cursor position of a known problem (the test's snapshot source). */
function snapshotAt(dividend: number, divisor: number, cursor: number): LongDivisionWorkSnapshot {
  const problem = divisionEngine.createProblem(dividend, divisor);
  return longDivOf(projectSnapshot(problem, cursor));
}

function allCellsOf(snapshot: LongDivisionWorkSnapshot): readonly MatrixCell[] {
  return [
    ...snapshot.divisorRail,
    ...snapshot.quotientRow,
    ...snapshot.dividendRow,
    ...snapshot.workRows.flatMap((row) => row.cells),
  ];
}

/** Render the view at one cursor position of a known problem. */
function renderAt(dividend: number, divisor: number, cursor: number) {
  return render(<LongDivisionWorkView snapshot={snapshotAt(dividend, divisor, cursor)} />);
}

/** Render the completed view of a known problem. */
function renderSolved(dividend: number, divisor: number) {
  const problem = divisionEngine.createProblem(dividend, divisor);
  return renderAt(dividend, divisor, problem.model.steps.length);
}

describe('LongDivisionWorkView', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the divisor on the left of the bracket, ahead of the dividend (9 ⟌ 5 order)', () => {
    const { container } = renderAt(458, 3, 0);
    // Initial text order: the active quotient placeholder, then the divisor
    // rail digit, then the dividend digits — the divisor sits left of the
    // bracket (D5/LD-02), never inside it.
    expect(container.textContent).toContain('3458');
    // The active target renders as the placeholder dot.
    expect(container.textContent).toContain('·');
  });

  it('renders the quotient row above the dividend, zeros as written (128 ÷ 4 → 032)', () => {
    const { container } = renderSolved(128, 4);
    // The solved quotient row shows the leading zero exactly as entered.
    expect(container.textContent).toContain('032');
    // No active placeholder remains on the completed snapshot.
    expect(container.textContent).not.toContain('·');
  });

  it('renders work rows including the partial-dividend assembly (458 ÷ 3)', () => {
    const { container } = renderSolved(458, 3);
    // The cycle-1 merged partial-dividend row shows the assembled partial
    // dividend "08" (previous difference digit + brought-down digit) —
    // adjacency proves the assembly renders as one place-aligned row.
    expect(container.textContent).toContain('08');
    // The two-digit product 15 renders place-aligned across its columns.
    expect(container.textContent).toContain('15');
  });

  it('shows the remainder decoration on the completed inexact snapshot only (D12)', () => {
    const { container } = renderSolved(458, 3);
    // The decoration marker renders from the snapshot fact — never an input.
    expect(container.textContent).toContain('R2');
    expect(container.querySelector('input, button')).toBeNull();
  });

  it('suppresses the decoration on the completed exact snapshot (never R0)', () => {
    const { container } = renderSolved(402, 3);
    expect(container.textContent).not.toContain('R');
  });

  it('renders no decoration mid-work even when the remainder will be positive', () => {
    // Cursor 5 of 458 ÷ 3: mid-work, before the final difference resolves.
    const { container } = renderAt(458, 3, 5);
    expect(container.textContent).not.toContain('R');
    // The active product step (15) shows its placeholder target.
    expect(container.textContent).toContain('·');
  });

  it('renders exactly one active target at an active cursor', () => {
    const { container } = renderAt(458, 3, 0);
    const text = container.textContent ?? '';
    // The placeholder dot marks the single active target cell; the rail and
    // dividend are plain operand cells and never active.
    expect(text.split('·').length - 1).toBe(1);
  });

  it('renders the × chrome and a subtraction bar per product row at the initial cursor (LD-14/LD-16)', () => {
    const { container } = renderAt(458, 3, 0);
    const text = container.textContent ?? '';
    // The × chrome sits in the quotient-row gutter — static view decoration.
    expect(text).toContain('×');
    // One subtraction bar per product row from cursor 0: bars render the
    // subtraction engine's symbol through the registry (never the division
    // ':' symbol, which stays inert).
    const symbol = OPERATION_ENGINES.subtraction.operatorSymbol;
    expect(text.split(symbol).length - 1).toBe(3);
  });

  it('renders the pre-laid-out faint skeleton matching the snapshot (LD-13/LD-15)', () => {
    const { container } = renderAt(458, 3, 0);
    // The DOM's faint boxes (the work-cell faint style) match the snapshot's
    // pending in-span cells exactly — rows never appear mid-session.
    const snapshot = snapshotAt(458, 3, 0);
    const expectedFaint = allCellsOf(snapshot).filter((cell) => cell.kind === 'empty' && !cell.active).length;
    const faintBoxes = [...container.querySelectorAll('span')].filter((el) =>
      el.className.includes('border-rpg-border/40'),
    );
    expect(faintBoxes).toHaveLength(expectedFaint);
    expect(expectedFaint).toBeGreaterThan(0);
  });

  it('keeps a subtraction bar after every product row when solved (LD-14)', () => {
    const { container } = renderSolved(458, 3);
    const symbol = OPERATION_ENGINES.subtraction.operatorSymbol;
    expect((container.textContent ?? '').split(symbol).length - 1).toBe(3);
  });

  it('renders the remainder decoration beside the quotient row, not above the layout (LD-07)', () => {
    const { container } = renderSolved(458, 3);
    const root = container.firstElementChild;
    expect(root).not.toBeNull();
    if (!root) return;
    // The layout is a two-row column flow — the quotient-row line and the
    // bracket row. There is no header row above the layout.
    expect(root.children).toHaveLength(2);
    const quotientLine = root.firstElementChild;
    expect(quotientLine).not.toBeNull();
    if (!quotientLine) return;
    // The marker lives on the quotient-row line, as the last element right of
    // the quotient cells.
    const decorations = [...quotientLine.querySelectorAll('span')].filter((el) => el.textContent === 'R2');
    expect(decorations).toHaveLength(1);
    expect(decorations[0].parentElement?.lastElementChild).toBe(decorations[0]);
  });

  it('keeps the × chrome view-only — no snapshot field carries it (LD-16)', () => {
    const snapshot = snapshotAt(458, 3, 0);
    expect(JSON.stringify(snapshot)).not.toContain('×');
  });
});