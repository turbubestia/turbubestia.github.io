import type { LongDivisionWorkSnapshot, MatrixCell } from '../math/common';
import { OperatorLineView } from './OperatorLineView';

// Long-division written-work view: renders the bracket layout — divisor rail
// left of the bracket (D5/LD-02: `9 ⟌ 5` order), quotient row above the bar
// (zeros as written, D11) with the × gutter chrome (LD-16) and the remainder
// decoration beside it (LD-07), dividend inside the bracket, and the
// pre-laid-out work rows below (LD-13) with a subtraction bar after every
// product row (LD-14 — operatorLines facts through the shared operator-line
// convention).
//
// Reads only snapshot data: values, placements, the bracket geometry, the
// operator-line facts, and the decoration all arrive from the math domain's
// projection — this view performs no arithmetic, no value placement, no sign
// inference, and no per-operation branching. The single static exception is
// the × chrome (P11): view-only decoration, not a snapshot fact, never
// interactive, never derived from step data.

export function LongDivisionWorkView({ snapshot }: { snapshot: LongDivisionWorkSnapshot }) {
  const linesAfterRow = new Map<number, LongDivisionWorkSnapshot['operatorLines'][number][]>();
  for (const line of snapshot.operatorLines) {
    const lines = linesAfterRow.get(line.afterRow) ?? [];
    lines.push(line);
    linesAfterRow.set(line.afterRow, lines);
  }

  return (
    <div className="inline-flex flex-col gap-1 font-rpg text-2xl">
      {/* Quotient row above the bar, aligned over the dividend. The × gutter
          chrome marks that the divisor is multiplied by the quotient (LD-16:
          static view decoration, unconditional). The remainder decoration
          renders beside the quotient row on this line (LD-07), from the
          model's final-difference fact; the converter suppresses it when
          exact (D12). The transparent edge mirrors the bracket's left geometry
          so the cells line up with the dividend row below. */}
      <div className="flex items-end">
        <span className="flex h-8 w-8 items-center justify-center text-rpg-text-dim" aria-hidden>
          ×
        </span>
        <div className="border-l-2 border-transparent pl-1">
          <div className="flex items-end gap-1">
            {snapshot.quotientRow.map((cell, index) => (
              <WorkCell key={`quotient-${index}`} cell={cell} highlight />
            ))}
            {snapshot.remainderDecoration !== null && (
              <span className="flex h-8 items-center pl-2 font-pixel text-sm text-rpg-highlight">
                R{snapshot.remainderDecoration.value}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bracket: divisor rail left of the bar-and-edge; the bar (top border)
          and the short left edge wrap the dividend row only, as the written
          algorithm draws them. Work rows sit below, aligned to the dividend's
          columns; each product row is followed by its subtraction bar — the
          operatorLines facts are the sole source for where bars appear (LD-14:
          the view infers nothing from step data). */}
      <div className="flex items-start">
        <div className="mt-0.5 flex items-end gap-1">
          {snapshot.divisorRail.map((cell, index) => (
            <WorkCell key={`rail-${index}`} cell={cell} highlight={false} />
          ))}
        </div>
        <div className="flex flex-col">
          <div className="flex items-end rounded-tl-md border-l-2 border-t-2 border-rpg-border-light pl-1">
            {snapshot.dividendRow.map((cell, index) => (
              <WorkCell key={`dividend-${index}`} cell={cell} highlight={false} />
            ))}
          </div>
          <div className="flex flex-col gap-0.5 pl-1.5">
            {snapshot.workRows.map((row, rowIndex) => (
              <div key={`work-${rowIndex}-${row.cycle}`}>
                <div className="flex items-end gap-1">
                  {row.cells.map((cell, index) => (
                    <WorkCell key={`work-${rowIndex}-${index}`} cell={cell} highlight />
                  ))}
                </div>
                {linesAfterRow.get(rowIndex)?.map((line, lineIndex) => (
                  <OperatorLineView key={`operator-${rowIndex}-${lineIndex}`} operation={line.operation} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkCell({ cell, highlight }: { cell: MatrixCell; highlight: boolean }) {
  const isSkip = cell.kind === 'skip';
  const isActive = cell.kind === 'empty' && cell.active;
  const digitText = cell.kind === 'value' ? String(cell.value) : isActive ? '·' : '';
  const valueSize = cell.kind === 'value' && String(cell.value).length > 1 ? 'text-base' : 'text-2xl';
  const cellStateClass = isSkip
    ? 'border-transparent bg-transparent text-transparent'
    : isActive
      ? 'border-rpg-border-light bg-rpg-panel-deep text-rpg-text'
      : cell.kind === 'value'
        ? highlight
          ? 'border-rpg-highlight/60 bg-rpg-highlight/10 text-rpg-highlight'
          : 'border-rpg-border bg-rpg-panel text-rpg-text'
        : 'border-rpg-border/40 bg-rpg-panel/40 text-rpg-border-light';

  return (
    <div className="flex h-8 w-8 items-center justify-center">
      <span
        aria-hidden={isSkip}
        className={`flex h-8 w-8 items-center justify-center rounded border ${valueSize} ${cellStateClass}`}
      >
        {digitText}
      </span>
    </div>
  );
}