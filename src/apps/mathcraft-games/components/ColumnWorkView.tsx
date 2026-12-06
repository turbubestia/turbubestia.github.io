import type { ColumnWorkSnapshot, MatrixCell, OperationType, RowType } from '../math/common';
import { OPERATION_ENGINES } from '../math/registry';

// Column-family written-work view (MOR-06): renders matrix rows, carry
// styling, active targets, operator lines, and the final-answer highlight,
// reading only snapshot data. Values, placements, regrouping, and operator
// positions all arrive from the math domain's projection — this view performs
// no arithmetic, no value placement, and no sign inference. Labels and symbols
// are engine metadata read through the registry (including 'addition' lines
// inside multiplication problems).

export function ColumnWorkView({ snapshot }: { snapshot: ColumnWorkSnapshot }) {
  const solved = snapshot.stepIndex === null;
  const linesAfterRow = new Map<number, ColumnWorkSnapshot['operatorLines'][number][]>();
  for (const line of snapshot.operatorLines) {
    const lines = linesAfterRow.get(line.afterRow) ?? [];
    lines.push(line);
    linesAfterRow.set(line.afterRow, lines);
  }

  return (
    <div className="inline-flex flex-col gap-0.5 font-rpg text-2xl">
      {snapshot.problemMatrix.map((row, rowIndex) => (
        <div key={`row-${rowIndex}`}>
          <SnapshotRow
            cells={row}
            rowType={snapshot.rowTypes[rowIndex]}
            isFinalAnswer={solved && rowIndex === snapshot.problemMatrix.length - 1}
            highlightValues={rowIndex >= snapshot.operandCount
              && snapshot.rowTypes[rowIndex] === 'number'}
          />
          {linesAfterRow.get(rowIndex)?.map((line, lineIndex) => (
            <OperatorLineView key={`operator-${rowIndex}-${lineIndex}`} operation={line.operation} />
          ))}
        </div>
      ))}
    </div>
  );
}

function SnapshotRow({
  cells,
  rowType,
  isFinalAnswer,
  highlightValues,
}: {
  cells: readonly MatrixCell[];
  rowType: RowType;
  isFinalAnswer: boolean;
  highlightValues: boolean;
}) {
  return (
    <div className="flex items-end gap-1">
      <span className="w-6" aria-hidden />
      {cells.map((cell, i) => (
        <SnapshotCell key={i} cell={cell} rowType={rowType} isFinalAnswer={isFinalAnswer} highlightValues={highlightValues} />
      ))}
    </div>
  );
}

function SnapshotCell({
  cell,
  rowType,
  isFinalAnswer,
  highlightValues,
}: {
  cell: MatrixCell;
  rowType: RowType;
  isFinalAnswer: boolean;
  highlightValues: boolean;
}) {
  const isCarry = rowType === 'carry';
  const isSkip = cell.kind === 'skip';
  const isActive = cell.kind === 'empty' && cell.active;
  const digitText = cell.kind === 'value' ? String(cell.value) : isActive ? '·' : '';
  const valueSize = cell.kind === 'value' && String(cell.value).length > 1 ? 'text-base' : 'text-2xl';
  const cellStateClass = isSkip
    ? 'border-transparent bg-transparent text-transparent'
    : isActive
      ? 'border-rpg-border-light bg-rpg-panel-deep text-rpg-text'
      : cell.kind === 'value'
        ? isFinalAnswer || highlightValues
          ? 'border-rpg-highlight/60 bg-rpg-highlight/10 text-rpg-highlight'
          : isCarry
            ? 'border-rpg-carry/40 bg-rpg-carry/10 text-rpg-carry'
            : 'border-rpg-border bg-rpg-panel text-rpg-text'
        : 'border-rpg-border/40 bg-rpg-panel/40 text-rpg-border-light';

  return (
    <div className={`flex ${isCarry ? 'h-6' : 'h-8'} w-8 items-center justify-center`}>
      <span
        aria-hidden={isSkip}
        className={`flex ${isCarry ? 'h-5 text-xs' : 'h-8'} w-8 items-center justify-center rounded border ${valueSize} ${cellStateClass}`}
      >
        {digitText}
      </span>
    </div>
  );
}

function OperatorLineView({ operation }: { operation: OperationType }) {
  const symbol = OPERATION_ENGINES[operation].operatorSymbol;
  return (
    <div className="flex items-center gap-1" aria-hidden>
      <span className="w-6 text-center font-pixel text-sm text-rpg-text-dim">{symbol}</span>
      <span className="flex-1 border-t-2 border-rpg-border-light" />
    </div>
  );
}