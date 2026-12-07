// Long-division projection tests: purity, per-cursor geometry validation over
// the golden cases, fact traceability, decoration timing/suppression (D12)
// with beside-quotient placement (LD-07), the pre-laid-out 2n row set (LD-13),
// subtraction operator-line facts (LD-14), the cell-state convention (LD-15),
// validator corruption cases, and zero-quotient rendering as written (D11).
// Mirrors the columnProjection.test.ts discipline — the converter owns
// placement, the tests assert snapshot facts, never recomputed arithmetic.

import { describe, expect, it } from 'vitest';
import type {
  GeneratedProblem,
  LongDivisionWorkRow,
  LongDivisionWorkSnapshot,
  OperatorLine,
  RenderSnapshot,
} from './common';
import { createSeededRandom } from './common';
import { divisionEngine } from './division';
import { projectSnapshot, validateSnapshot } from './columnProjection';
import { generateProblem } from './index';
import { GOLDEN_LONG_DIVISION_FIXED_CASES, GOLDEN_LONG_DIVISION_SYNCED_CASES } from './goldenMatrices.data';

/** Long-div family: projectSnapshot routes by layout kind; narrow to the member. */
function longDivOf(snapshot: RenderSnapshot): LongDivisionWorkSnapshot {
  if (snapshot.layout !== 'longDiv') {
    throw new Error(`expected a longDiv snapshot, got ${snapshot.layout}`);
  }
  return snapshot;
}

function projectAll(problem: GeneratedProblem): LongDivisionWorkSnapshot[] {
  return Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) => longDivOf(projectSnapshot(problem, cursor)));
}

function allCells(snapshot: LongDivisionWorkSnapshot) {
  return [
    ...snapshot.divisorRail,
    ...snapshot.quotientRow,
    ...snapshot.dividendRow,
    ...snapshot.workRows.flatMap((row) => row.cells),
  ];
}

describe('long-division projection: purity', () => {
  it('repeated projections deep-equal and never mutate prior output', () => {
    const problem = divisionEngine.createProblem(458, 3);
    const first = longDivOf(projectSnapshot(problem, 0));
    const frozenCopy = structuredClone(first);

    // Projecting across the whole progression must not disturb earlier output.
    for (let cursor = 0; cursor <= problem.model.steps.length; cursor += 1) {
      projectSnapshot(problem, cursor);
    }

    expect(first).toEqual(frozenCopy);
    expect(longDivOf(projectSnapshot(problem, 0))).toEqual(frozenCopy);
  });
});

describe('long-division projection: geometry validation over the golden cases', () => {
  it('validates green at every cursor for every fixed golden case', () => {
    for (const goldenCase of GOLDEN_LONG_DIVISION_FIXED_CASES) {
      const problem = divisionEngine.createProblem(goldenCase.pair[0], goldenCase.pair[1]);
      projectAll(problem).forEach((snapshot, cursor) => {
        expect(validateSnapshot(problem, snapshot, cursor), `${goldenCase.id} cursor ${cursor}`).toBeNull();
      });
    }
  });

  it('validates green at every cursor for every seeded golden case', () => {
    for (const goldenCase of GOLDEN_LONG_DIVISION_SYNCED_CASES) {
      const random = createSeededRandom(goldenCase.seed);
      for (let draw = 0; draw < goldenCase.draws.length; draw += 1) {
        const generated = generateProblem(goldenCase.config, { random });
        expect(generated.ok).toBe(true);
        if (!generated.ok) return;
        projectAll(generated.problem).forEach((snapshot, cursor) => {
          expect(
            validateSnapshot(generated.problem, snapshot, cursor),
            `${goldenCase.id} draw ${draw} cursor ${cursor}`,
          ).toBeNull();
        });
      }
    }
  });
});

describe('long-division projection: fact traceability', () => {
  it('never renders a value that is not derived from problem/model facts', () => {
    const cases: readonly (readonly [number, number])[] = [
      [458, 3],
      [128, 4],
      [402, 3],
      [405, 4],
      [7, 2],
    ];
    for (const [dividend, divisor] of cases) {
      const problem = divisionEngine.createProblem(dividend, divisor);
      const allowed = new Set<number>();
      // Operand digits (dividend row, divisor rail).
      for (const operand of [dividend, divisor]) {
        for (const digit of String(operand)) allowed.add(Number(digit));
      }
      // Model facts: every entered step value and each of its digits — the
      // partial-dividend assemblies concatenate difference digits with the
      // brought-down digit, so digit-level coverage subsumes them.
      for (const step of problem.model.steps) {
        allowed.add(step.expected);
        for (const digit of String(step.expected)) allowed.add(Number(digit));
      }

      for (const snapshot of projectAll(problem)) {
        for (const cell of allCells(snapshot)) {
          if (cell.kind === 'value') {
            expect(allowed.has(cell.value), `${dividend} ÷ ${divisor} rendered ${cell.value}`).toBe(true);
          }
        }
        if (snapshot.remainderDecoration !== null) {
          // The decoration carries the model's final-difference fact.
          expect(allowed.has(snapshot.remainderDecoration.value)).toBe(true);
        }
      }
    }
  });
});

describe('long-division projection: remainder decoration (D12)', () => {
  it('renders the decoration exactly on the completed snapshot when the remainder is positive', () => {
    const problem = divisionEngine.createProblem(458, 3); // remainder 2
    const snapshots = projectAll(problem);
    for (let cursor = 0; cursor < snapshots.length - 1; cursor += 1) {
      expect(snapshots[cursor].remainderDecoration, `cursor ${cursor}`).toBeNull();
    }
    // Placement: beside the quotient row (LD-07) — never a header position.
    expect(snapshots[snapshots.length - 1].remainderDecoration).toEqual({ value: 2, placement: 'quotient-row' });
  });

  it('suppresses the decoration entirely on exact divisions (never R0)', () => {
    const problem = divisionEngine.createProblem(402, 3); // exact
    for (const snapshot of projectAll(problem)) {
      expect(snapshot.remainderDecoration).toBeNull();
    }
  });
});

describe('long-division projection: bracket layout and placement', () => {
  it('lays out the bracket facts for 458 ÷ 3 at the initial cursor', () => {
    const initial = projectAll(divisionEngine.createProblem(458, 3))[0];
    // Divisor rail: resolved, never active (the divisor is an operand).
    expect(initial.divisorRail).toEqual([{ kind: 'value', value: 3 }]);
    // Dividend row: static resolved digits inside the bracket.
    expect(initial.dividendRow).toEqual([
      { kind: 'value', value: 4 },
      { kind: 'value', value: 5 },
      { kind: 'value', value: 8 },
    ]);
    // Quotient row: first position active, later positions inactive slots.
    expect(initial.quotientRow).toEqual([
      { kind: 'empty', active: true },
      { kind: 'empty', active: false },
      { kind: 'empty', active: false },
    ]);
    // The work area is pre-laid-out from cursor 0 (LD-13): the full 2n-row
    // skeleton exists with in-span faint empties — no row hides behind skips —
    // and exactly one active target overall (the quotient step).
    expect(initial.workRows.map((row) => [row.kind, row.cycle])).toEqual([
      ['product', 0],
      ['partial-dividend', 0],
      ['product', 1],
      ['partial-dividend', 1],
      ['product', 2],
      ['difference', 2],
    ]);
    expect(allCells(initial).filter((cell) => cell.kind === 'empty' && cell.active)).toHaveLength(1);
  });

  it('resolves work rows per cycle and keeps the partial-dividend assembly (458 ÷ 3)', () => {
    const snapshots = projectAll(divisionEngine.createProblem(458, 3));

    // Cursor 5: the two-digit product 15 is active — its ones-place anchor
    // cell sits at the cycle's quotient place (tens) and the leading digit is
    // a faint empty (LD-15), not a skip.
    const productActive = snapshots[5].workRows.find((row) => row.cycle === 1 && row.kind === 'product');
    expect(snapshots[5].expected).toBe(15);
    expect(productActive?.cells).toEqual([
      { kind: 'empty', active: false },
      { kind: 'empty', active: true },
      { kind: 'skip' },
    ]);

    // Cursor 6: the product resolves as place-aligned digits.
    const productResolved = snapshots[6].workRows.find((row) => row.cycle === 1 && row.kind === 'product');
    expect(productResolved?.cells).toEqual([
      { kind: 'value', value: 1 },
      { kind: 'value', value: 5 },
      { kind: 'skip' },
    ]);

    // Cursor 7: the merged partial-dividend row shows the resolved difference
    // digit plus the active brought-down digit — the assembled partial dividend.
    const partialActive = snapshots[7].workRows.find((row) => row.cycle === 1 && row.kind === 'partial-dividend');
    expect(partialActive?.cells).toEqual([
      { kind: 'skip' },
      { kind: 'value', value: 0 },
      { kind: 'empty', active: true },
    ]);
  });

  it('orders the 2n work rows and renders the remainder as the final difference (458 ÷ 3)', () => {
    const terminal = projectAll(divisionEngine.createProblem(458, 3)).at(-1)!;
    // 2n rows (LD-13): product + merged partial-dividend per non-final cycle,
    // product + standalone difference (remainder) in the final cycle. The step
    // sequence is unchanged (P10) — only where digits render changed.
    expect(terminal.workRows.map((row) => [row.kind, row.cycle])).toEqual([
      ['product', 0],
      ['partial-dividend', 0],
      ['product', 1],
      ['partial-dividend', 1],
      ['product', 2],
      ['difference', 2],
    ]);
    expect(terminal.quotientRow).toEqual([
      { kind: 'value', value: 1 },
      { kind: 'value', value: 5 },
      { kind: 'value', value: 2 },
    ]);
    // The remainder is the final difference, rendered at the ones place.
    expect(terminal.workRows.at(-1)?.cells).toEqual([
      { kind: 'skip' },
      { kind: 'skip' },
      { kind: 'value', value: 2 },
    ]);
  });
});

describe('long-division projection: subtraction operator lines (LD-14)', () => {
  it('emits one subtraction bar per product row at every cursor', () => {
    const problems = [
      divisionEngine.createProblem(458, 3),
      divisionEngine.createProblem(128, 4),
      divisionEngine.createProblem(7, 2),
    ];
    for (const problem of problems) {
      for (const snapshot of projectAll(problem)) {
        const productRows = snapshot.workRows
          .map((row, index) => ({ row, index }))
          .filter(({ row }) => row.kind === 'product');
        expect(productRows).toHaveLength(String(problem.left).length);
        expect(snapshot.operatorLines).toHaveLength(productRows.length);
        for (const line of snapshot.operatorLines) {
          expect(line.operation).toBe('subtraction');
          expect(snapshot.workRows[line.afterRow]?.kind).toBe('product');
        }
        // Each product row carries exactly its bar — no duplicates, no gaps.
        expect(snapshot.operatorLines.map((line) => line.afterRow).sort((a, b) => a - b)).toEqual(
          productRows.map(({ index }) => index),
        );
      }
    }
  });
});

describe('long-division projection: cell-state convention (LD-15)', () => {
  it('pre-lays-out the full cursor-0 skeleton with faint in-span empties (458 ÷ 3)', () => {
    // Every work row exists at cursor 0 with its model-known span faint and
    // unused positions skipped — pending is never `skip` (LD-15).
    const initial = projectAll(divisionEngine.createProblem(458, 3))[0];
    expect(initial.workRows).toEqual([
      { kind: 'product', cycle: 0, cells: [{ kind: 'empty', active: false }, { kind: 'skip' }, { kind: 'skip' }] },
      {
        kind: 'partial-dividend',
        cycle: 0,
        cells: [{ kind: 'empty', active: false }, { kind: 'empty', active: false }, { kind: 'skip' }],
      },
      { kind: 'product', cycle: 1, cells: [{ kind: 'empty', active: false }, { kind: 'empty', active: false }, { kind: 'skip' }] },
      {
        kind: 'partial-dividend',
        cycle: 1,
        cells: [{ kind: 'skip' }, { kind: 'empty', active: false }, { kind: 'empty', active: false }],
      },
      { kind: 'product', cycle: 2, cells: [{ kind: 'skip' }, { kind: 'skip' }, { kind: 'empty', active: false }] },
      { kind: 'difference', cycle: 2, cells: [{ kind: 'skip' }, { kind: 'skip' }, { kind: 'empty', active: false }] },
    ]);
  });

  it('keeps exactly one active target at every cursor and resolves fully at terminal', () => {
    const snapshots = projectAll(divisionEngine.createProblem(458, 3));
    snapshots.forEach((snapshot, cursor) => {
      const active = allCells(snapshot).filter((cell) => cell.kind === 'empty' && cell.active);
      const isTerminal = cursor === snapshots.length - 1;
      expect(active, `cursor ${cursor}`).toHaveLength(isTerminal ? 0 : 1);
    });
    // Terminal: every cell resolved — no faint boxes remain.
    expect(allCells(snapshots.at(-1)!).every((cell) => cell.kind !== 'empty')).toBe(true);
  });

  it('keeps a zero product as a one-cell faint span (128 ÷ 4)', () => {
    const initial = projectAll(divisionEngine.createProblem(128, 4))[0];
    const productRow = initial.workRows.find((row) => row.kind === 'product' && row.cycle === 0);
    expect(productRow?.cells).toEqual([{ kind: 'empty', active: false }, { kind: 'skip' }, { kind: 'skip' }]);
  });
});

describe('long-division projection: validator corruption cases', () => {
  const problem = divisionEngine.createProblem(458, 3);
  const terminalCursor = problem.model.steps.length;

  type MutableBody = Omit<LongDivisionWorkSnapshot, 'workRows' | 'operatorLines'> & {
    workRows: LongDivisionWorkRow[];
    operatorLines: OperatorLine[];
  };

  /** Projects the terminal, deep-clones it, applies one corruption, revalidates. */
  function corrupted(mutate: (snapshot: MutableBody) => void): string | null {
    const snapshot = structuredClone(longDivOf(projectSnapshot(problem, terminalCursor))) as MutableBody;
    mutate(snapshot);
    return validateSnapshot(problem, snapshot, terminalCursor);
  }

  it('rejects a corrupted work-row count', () => {
    expect(corrupted((snapshot) => { snapshot.workRows.pop(); })).toBe(
      'work row count does not match the dividend shape',
    );
  });

  it('rejects a corrupted row-kind sequence', () => {
    expect(corrupted((snapshot) => { snapshot.workRows[1].kind = 'difference'; })).toBe(
      'work row kind sequence inconsistent',
    );
  });

  it('rejects out-of-range operator lines', () => {
    expect(corrupted((snapshot) => { snapshot.operatorLines[0].afterRow = 99; })).toBe('operator line out of bounds');
  });

  it('rejects an operator line that does not follow a product row', () => {
    expect(corrupted((snapshot) => { snapshot.operatorLines[0] = { afterRow: 1, operation: 'subtraction' }; })).toBe(
      'operator line does not follow a product row',
    );
  });

  it('rejects a missing operator line', () => {
    expect(corrupted((snapshot) => { snapshot.operatorLines.pop(); })).toBe(
      'operator line count does not match the product rows',
    );
  });

  it('accepts legitimate zero-product and leading-zero-assembly shapes', () => {
    // 128 ÷ 4: zero quotient and zero product one-cell spans — valid at every cursor.
    const zeroQuotient = divisionEngine.createProblem(128, 4);
    for (let cursor = 0; cursor <= zeroQuotient.model.steps.length; cursor += 1) {
      expect(validateSnapshot(zeroQuotient, projectSnapshot(zeroQuotient, cursor), cursor), `cursor ${cursor}`).toBeNull();
    }
    // 458 ÷ 3: the leading-zero assembly "08" on the merged partial-dividend row.
    for (let cursor = 0; cursor <= terminalCursor; cursor += 1) {
      expect(validateSnapshot(problem, projectSnapshot(problem, cursor), cursor), `cursor ${cursor}`).toBeNull();
    }
  });
});

describe('long-division projection: zero-quotient rendering (D11)', () => {
  it('shows a leading zero quotient digit as written (128 ÷ 4 → 032)', () => {
    const problem = divisionEngine.createProblem(128, 4);
    const terminal = projectAll(problem).at(-1)!;
    const quotientDigits = terminal.quotientRow.map((cell) => (cell.kind === 'value' ? cell.value : null));
    expect(quotientDigits).toEqual([0, 3, 2]);
    // The quotient text numerically equals the result even with leading-zero text.
    expect(Number(quotientDigits.join(''))).toBe(problem.result);
    expect(validateSnapshot(problem, terminal, problem.model.steps.length)).toBeNull();
  });

  it('renders mid-problem zero quotient digits as written (405 ÷ 4)', () => {
    const terminal = projectAll(divisionEngine.createProblem(405, 4)).at(-1)!;
    expect(terminal.quotientRow.map((cell) => (cell.kind === 'value' ? cell.value : null))).toEqual([1, 0, 1]);
  });
});