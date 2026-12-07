import { describe, expect, it } from 'vitest';
import type { ColumnStep, ColumnWorkSnapshot, GeneratedProblem, MatrixCell, OperationType, RenderSnapshot } from './common';
import { projectSnapshot, validateSnapshot } from './columnProjection';
import { OPERATION_ENGINES } from './registry';

function createProblem(operation: OperationType, left: number, right: number): GeneratedProblem {
  return OPERATION_ENGINES[operation].createProblem(left, right);
}

/** Column-family cases: projectSnapshot routes by layout kind; narrow to the column member. */
function columnOf(snapshot: RenderSnapshot): ColumnWorkSnapshot {
  if (snapshot.layout !== 'column') {
    throw new Error(`expected a column snapshot, got ${snapshot.layout}`);
  }
  return snapshot;
}

/** Column-family cases only: narrows the step union to the column member. */
function columnStepsOf(problem: GeneratedProblem): readonly ColumnStep[] {
  return problem.model.steps.filter((step): step is ColumnStep => step.role.kind !== 'long-division');
}

function projectAll(problem: GeneratedProblem): ColumnWorkSnapshot[] {
  return Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) => columnOf(projectSnapshot(problem, cursor)));
}

function rowValues(cells: readonly MatrixCell[]): (number | '*' | 'x' | 'o')[] {
  return cells.map((cell) => {
    if (cell.kind === 'skip') return 'x';
    if (cell.kind === 'empty') return cell.active ? '*' : 'o';
    return cell.value;
  });
}

describe('column projection (supersedes the retired snapshot builders)', () => {
  it('places intermediate and terminal addition carries in their destination rows', () => {
    const snapshots = projectAll(createProblem('addition', 36, 97));

    expect(snapshots).toHaveLength(3);
    expect(snapshots[0].expected).toBe(13);
    expect(snapshots[0].rowTypes).toEqual(['number', 'number', 'carry', 'number']);
    expect(rowValues(snapshots[0].problemMatrix[2])).toEqual(['x', '*', 'x']);
    expect(rowValues(snapshots[0].problemMatrix[3])).toEqual(['o', 'o', '*']);

    expect(snapshots[1].expected).toBe(13);
    expect(rowValues(snapshots[1].problemMatrix[2])).toEqual(['x', 1, 'x']);
    expect(rowValues(snapshots[1].problemMatrix[3])).toEqual(['*', '*', 3]);

    expect(snapshots[2].stepIndex).toBeNull();
    expect(rowValues(snapshots[2].problemMatrix[3])).toEqual([1, 3, 3]);
  });

  it('shows subtraction regrouping only after the borrowing step is accepted', () => {
    const snapshots = projectAll(createProblem('subtraction', 94, 49));

    expect(snapshots[0].expected).toBe(5);
    expect(rowValues(snapshots[0].problemMatrix[0])).toEqual([9, 4]);
    expect(rowValues(snapshots[1].problemMatrix[0])).toEqual([8, 14]);
    expect(rowValues(snapshots[2].problemMatrix[0])).toEqual([9, 4]);
    expect(rowValues(snapshots[1].problemMatrix[2])).toEqual(['*', 5]);
    expect(rowValues(snapshots[2].problemMatrix[2])).toEqual([4, 5]);
  });

  it('propagates subtraction borrowing through zero places', () => {
    const snapshots = projectAll(createProblem('subtraction', 100, 1));
    expect(rowValues(snapshots[1].problemMatrix[0])).toEqual([0, 9, 10]);
    expect(snapshots[1].expected).toBe(9);
  });

  it('uses a multi-cell answer for one-digit multiplication without a carry row', () => {
    const snapshots = projectAll(createProblem('multiplication', 3, 9));
    expect(snapshots[0].expected).toBe(27);
    expect(snapshots[0].rowTypes).toEqual(['number', 'number', 'number']);
    expect(rowValues(snapshots[1].problemMatrix[2])).toEqual([2, 7]);

    const oneTimesOne = projectAll(createProblem('multiplication', 1, 1));
    expect(oneTimesOne[1].problemMatrix[2]).toHaveLength(1);
    expect(rowValues(oneTimesOne[1].problemMatrix[2])).toEqual([1]);
  });

  it('shows intermediate and terminal carries for multi-digit by one-digit multiplication', () => {
    const snapshots = projectAll(createProblem('multiplication', 39, 3));

    expect(snapshots.map((snapshot) => snapshot.expected)).toEqual([27, 11, null]);
    expect(snapshots.every((snapshot) => snapshot.rowTypes.join(',') === 'number,number,carry,number')).toBe(true);
    expect(rowValues(snapshots[0].problemMatrix[2])).toEqual(['x', '*', 'x']);
    expect(rowValues(snapshots[0].problemMatrix[3])).toEqual(['o', 'o', '*']);
    expect(rowValues(snapshots[1].problemMatrix[2])).toEqual(['x', 2, 'x']);
    expect(rowValues(snapshots[1].problemMatrix[3])).toEqual(['*', '*', 7]);
    expect(rowValues(snapshots[2].problemMatrix[2])).toEqual(['x', 2, 'x']);
    expect(rowValues(snapshots[2].problemMatrix[3])).toEqual([1, 1, 7]);
  });

  it('does not add a carry row when one-digit multiplication has no interior carry', () => {
    const snapshots = projectAll(createProblem('multiplication', 12, 3));

    expect(snapshots[0].rowTypes).toEqual(['number', 'number', 'number']);
    expect(rowValues(snapshots.at(-1)!.problemMatrix[2])).toEqual([3, 6]);
  });

  it('aligns shifted partial-product carries and final addition carries', () => {
    const snapshots = projectAll(createProblem('multiplication', 87, 72));
    const complete = snapshots[snapshots.length - 1];
    const rows = complete.problemMatrix.map(rowValues);

    expect(rows).toContainEqual(['x', 'x', 1, 'x']);
    expect(rows).toContainEqual(['x', 4, 'x', 'x']);
    expect(rows).toContainEqual([6, 0, 9, 'x']);
    expect(rows).toContainEqual(['x', 1, 'x', 'x']);
    expect(rows.at(-1)).toEqual([6, 2, 6, 4]);
    expect(complete.operatorLines).toEqual([
      { afterRow: 1, operation: 'multiplication' },
      { afterRow: 5, operation: 'addition' },
    ]);
  });

  it('clears completed partial-product carries when the next operation begins', () => {
    const snapshots = projectAll(createProblem('multiplication', 87, 72));
    const firstPartialProductCarryRow = 2;
    const firstPartialProductRow = 3;
    const secondPartialProductCarryRow = 4;
    const phaseBStart = 4;

    expect(rowValues(snapshots[1].problemMatrix[firstPartialProductCarryRow])).toEqual(['x', 'x', 1, 'x']);
    expect(rowValues(snapshots[2].problemMatrix[firstPartialProductCarryRow])).toEqual(['x', 'x', 'x', 'x']);
    expect(rowValues(snapshots[2].problemMatrix[firstPartialProductRow])).toEqual(['x', 1, 7, 4]);
    expect(rowValues(snapshots[3].problemMatrix[secondPartialProductCarryRow])).toEqual(['x', 4, 'x', 'x']);
    expect(rowValues(snapshots[phaseBStart].problemMatrix[firstPartialProductCarryRow])).toEqual(['x', 'x', 'x', 'x']);
    expect(rowValues(snapshots[phaseBStart].problemMatrix[secondPartialProductCarryRow])).toEqual(['x', 'x', 'x', 'x']);
  });

  it('aligns the complete product without adding a spurious leading place', () => {
    const snapshots = projectAll(createProblem('multiplication', 31, 66));
    const complete = snapshots[snapshots.length - 1];
    expect(complete.problemMatrix.at(-1)?.map((cell) => (cell.kind === 'value' ? cell.value : null))).toEqual([2, 0, 4, 6]);
    expect(complete.problemMatrix[0]).toHaveLength(4);
  });

  it('does not place a carry in the ones place', () => {
    const snapshots = projectAll(createProblem('multiplication', 32, 65));
    const complete = snapshots[snapshots.length - 1];
    complete.rowTypes.forEach((rowType, rowIndex) => {
      if (rowType === 'carry') {
        expect(complete.problemMatrix[rowIndex].at(-1)?.kind).not.toBe('value');
      }
    });
  });

  it('auto-places a phase-B terminal carry as the answer leading digit (19 × 59 = 1121)', () => {
    const problem = createProblem('multiplication', 19, 59);
    // The final sum column carries into a new leading place: 1121.
    expect(problem.model.terminalCarries).toContainEqual({ kind: 'answer', value: 1, place: 3 });
    const snapshots = projectAll(problem);
    const preTerminal = snapshots[snapshots.length - 2];
    const terminal = snapshots[snapshots.length - 1];
    // Active placeholder on the producing step's cursor; resolved once past it.
    expect(rowValues(preTerminal.problemMatrix.at(-1)!)).toEqual(['*', '*', 2, 1]);
    expect(rowValues(terminal.problemMatrix.at(-1)!)).toEqual([1, 1, 2, 1]);
  });
});

describe('column projection: progression and purity contracts', () => {
  it('tags every projected snapshot with its layout kind', () => {
    for (const operation of ['addition', 'subtraction', 'multiplication'] as const) {
      const problem = createProblem(operation, 87, 72);
      for (const snapshot of projectAll(problem)) {
        expect(snapshot.layout).toBe('column');
      }
    }
  });

  it('produces N+1 snapshots with model-fact step fields and a complete terminal', () => {
    const cases: readonly (readonly [OperationType, number, number])[] = [
      ['addition', 36, 97],
      ['subtraction', 94, 49],
      ['multiplication', 87, 72],
    ];
    for (const [operation, left, right] of cases) {
      const problem = createProblem(operation, left, right);
      const total = problem.model.steps.length;
      const snapshots = projectAll(problem);
      expect(snapshots).toHaveLength(total + 1);

      snapshots.slice(0, total).forEach((snapshot, index) => {
        expect(snapshot.stepIndex).toBe(index);
        expect(snapshot.stepOperation).toBe(problem.model.steps[index].operation);
        expect(snapshot.expected).toBe(problem.model.steps[index].expected);
        expect(snapshot.problemMatrix.flat().some((cell) => cell.kind === 'empty' && cell.active)).toBe(true);
      });

      const terminal = snapshots[total];
      expect(terminal.stepIndex).toBeNull();
      expect(terminal.stepOperation).toBeNull();
      expect(terminal.expected).toBeNull();
      // Terminal state is complete: nothing waits for student input anymore.
      expect(terminal.problemMatrix.flat().some((cell) => cell.kind === 'empty' && cell.active)).toBe(false);
    }
  });

  it('is pure: repeated projections deep-equal and never mutate prior output', () => {
    const problem = createProblem('multiplication', 87, 72);
    const first = projectSnapshot(problem, 0);
    const frozenCopy = structuredClone(first);

    // Projecting across the whole progression must not disturb earlier output.
    for (let cursor = 0; cursor <= problem.model.steps.length; cursor += 1) {
      projectSnapshot(problem, cursor);
    }

    expect(first).toEqual(frozenCopy);
    expect(projectSnapshot(problem, 0)).toEqual(frozenCopy);
  });
});

describe('step-model invariant: displayed facts trace to model facts', () => {
  const cases: readonly (readonly [OperationType, number, number])[] = [
    ['addition', 36, 97],
    ['subtraction', 94, 49],
    ['subtraction', 100, 1],
    ['multiplication', 87, 72],
    ['multiplication', 19, 59],
  ];

  it('never renders a value that is not derived from problem/model facts', () => {
    for (const [operation, left, right] of cases) {
      const problem = createProblem(operation, left, right);
      const allowed = new Set<number>();
      for (const operand of [left, right]) {
        for (const digit of String(operand)) allowed.add(Number(digit));
      }
      for (const step of columnStepsOf(problem)) {
        allowed.add(step.writtenDigit);
        if (step.carryOut > 0) allowed.add(step.carryOut);
      }
      for (const fact of problem.model.terminalCarries) allowed.add(fact.value);
      if (operation === 'subtraction') {
        // Converter-owned regrouping rendering: a donor place loses one above,
        // chain places become 9s, and the borrowing place gains ten.
        for (const digit of String(left)) {
          allowed.add(Number(digit) - 1);
          allowed.add(Number(digit) + 10);
          allowed.add(9);
        }
      }

      for (const snapshot of projectAll(problem)) {
        for (const row of snapshot.problemMatrix) {
          for (const cell of row) {
            if (cell.kind === 'value') {
              expect(allowed.has(cell.value), `${operation} ${left}−${right} rendered ${cell.value}`).toBe(true);
            }
          }
        }
      }
    }
  });

  it('surfaces every step and terminal fact in the progression (nothing lost in conversion)', () => {
    for (const [operation, left, right] of cases) {
      const problem = createProblem(operation, left, right);
      const rendered = new Set<number>();
      for (const snapshot of projectAll(problem)) {
        for (const row of snapshot.problemMatrix) {
          for (const cell of row) {
            if (cell.kind === 'value') rendered.add(cell.value);
          }
        }
      }
      for (const step of columnStepsOf(problem)) {
        expect(rendered.has(step.writtenDigit), `${operation}: written digit ${step.writtenDigit} missing`).toBe(true);
        if (step.carryOut > 0) {
          expect(rendered.has(step.carryOut), `${operation}: carry ${step.carryOut} missing`).toBe(true);
        }
      }
      for (const fact of problem.model.terminalCarries) {
        expect(rendered.has(fact.value), `${operation}: terminal ${fact.value} missing`).toBe(true);
      }
    }
  });
});

describe('snapshot geometry validation (converter-owned concern)', () => {
  it('accepts well-formed projections at every cursor', () => {
    const problem = createProblem('addition', 36, 97);
    projectAll(problem).forEach((snapshot, cursor) => {
      expect(validateSnapshot(problem, snapshot, cursor)).toBeNull();
    });
  });

  it('rejects each geometry violation class', () => {
    const problem = createProblem('addition', 36, 97);
    const total = problem.model.steps.length;

    // Rectangularity: an extra matrix row without a matching row type.
    const ragged = structuredClone(columnOf(projectSnapshot(problem, 0)));
    (ragged.problemMatrix as MatrixCell[][]).push(
      Array.from({ length: ragged.problemMatrix[0].length }, () => ({ kind: 'skip' as const })),
    );
    expect(validateSnapshot(problem, ragged, 0)).toMatch(/rectangular/);

    // Operator-line bounds: a line placed after the final answer row.
    const badLine = structuredClone(columnOf(projectSnapshot(problem, 0)));
    badLine.operatorLines[0].afterRow = badLine.problemMatrix.length - 1;
    expect(validateSnapshot(problem, badLine, 0)).toMatch(/bounds/);

    // Progression shape: an active snapshot missing its step facts.
    const noFacts = structuredClone(columnOf(projectSnapshot(problem, 0)));
    noFacts.expected = null;
    expect(validateSnapshot(problem, noFacts, 0)).toMatch(/step facts/);

    // Terminal completeness: unresolved cells left in the completed state.
    const unresolved = structuredClone(columnOf(projectSnapshot(problem, total)));
    (unresolved.problemMatrix as MatrixCell[][]).at(-1)![0] = { kind: 'empty', active: false };
    expect(validateSnapshot(problem, unresolved, total)).toMatch(/unresolved/);

    // Final-answer text consistency with the problem result.
    const wrongAnswer = structuredClone(columnOf(projectSnapshot(problem, total)));
    const answerRow = wrongAnswer.problemMatrix.at(-1)!;
    const firstValueIndex = answerRow.findIndex((cell) => cell.kind === 'value');
    (answerRow[firstValueIndex] as Extract<MatrixCell, { kind: 'value' }>).value += 1;
    expect(validateSnapshot(problem, wrongAnswer, total)).toMatch(/does not match result/);
  });
});