// @vitest-environment jsdom
// Long-division work view tests: the view renders snapshot facts only. Every
// assertion is driven by projected snapshot data (divisor rail, quotient row,
// work rows, decoration, active targets) — never recomputed arithmetic.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { LongDivisionWorkSnapshot, RenderSnapshot } from '../math';
import { divisionEngine } from '../math/division';
import { projectSnapshot } from '../math/columnProjection';
import { LongDivisionWorkView } from './LongDivisionWorkView';

/** Long-div family: projectSnapshot routes by layout kind; narrow to the member. */
function longDivOf(snapshot: RenderSnapshot): LongDivisionWorkSnapshot {
  if (snapshot.layout !== 'longDiv') {
    throw new Error(`expected a longDiv snapshot, got ${snapshot.layout}`);
  }
  return snapshot;
}

/** Render the view at one cursor position of a known problem. */
function renderAt(dividend: number, divisor: number, cursor: number) {
  const problem = divisionEngine.createProblem(dividend, divisor);
  const snapshot = longDivOf(projectSnapshot(problem, cursor));
  return render(<LongDivisionWorkView snapshot={snapshot} />);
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

  it('renders work rows including the bring-down assembly (458 ÷ 3)', () => {
    const { container } = renderSolved(458, 3);
    // The cycle-1 bring-down row shows the assembled partial dividend "08"
    // (previous difference digit + brought-down digit) — adjacency proves
    // the assembly renders as one place-aligned row.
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
});