// Long-division projection tests: purity, per-cursor geometry validation over
// the golden cases, fact traceability, decoration timing/suppression (D12),
// and zero-quotient rendering as written (D11). Mirrors the
// columnProjection.test.ts discipline — the converter owns placement, the
// tests assert snapshot facts, never recomputed arithmetic.

import { describe, expect, it } from 'vitest';
import type { GeneratedProblem, LongDivisionWorkSnapshot, RenderSnapshot } from './common';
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
      // bring-down assemblies concatenate difference digits with the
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
    expect(snapshots[snapshots.length - 1].remainderDecoration).toEqual({ value: 2, placement: 'header' });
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
    // The work area starts blank; exactly one active target overall.
    expect(initial.workRows.every((row) => row.cells.every((cell) => cell.kind === 'skip'))).toBe(true);
    expect(allCells(initial).filter((cell) => cell.kind === 'empty' && cell.active)).toHaveLength(1);
  });

  it('resolves work rows per cycle and keeps the bring-down assembly (458 ÷ 3)', () => {
    const snapshots = projectAll(divisionEngine.createProblem(458, 3));

    // Cursor 5: the two-digit product 15 is active — its anchor cell sits at
    // the cycle's quotient place (tens); the tens digit slot stays blank
    // until the value resolves.
    const productActive = snapshots[5].workRows.find((row) => row.cycle === 1 && row.kind === 'product');
    expect(snapshots[5].expected).toBe(15);
    expect(productActive?.cells).toEqual([
      { kind: 'skip' },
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

    // Cursor 7: the bring-down assembly shows the previous difference digit
    // plus the active brought-down digit — the assembled partial dividend.
    const bringDownActive = snapshots[7].workRows.find((row) => row.cycle === 1 && row.kind === 'bring-down');
    expect(bringDownActive?.cells).toEqual([
      { kind: 'skip' },
      { kind: 'value', value: 0 },
      { kind: 'empty', active: true },
    ]);
  });

  it('orders the work rows and renders the remainder as the final difference (458 ÷ 3)', () => {
    const terminal = projectAll(divisionEngine.createProblem(458, 3)).at(-1)!;
    // 3n − 1 rows: product + difference per cycle, bring-down per non-final cycle.
    expect(terminal.workRows.map((row) => [row.kind, row.cycle])).toEqual([
      ['product', 0],
      ['difference', 0],
      ['bring-down', 0],
      ['product', 1],
      ['difference', 1],
      ['bring-down', 1],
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