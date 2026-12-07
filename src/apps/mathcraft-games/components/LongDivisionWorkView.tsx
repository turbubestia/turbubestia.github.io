import type { LongDivisionWorkSnapshot, MatrixCell } from '../math/common';

// Long-division written-work view: renders the bracket layout — divisor rail
// left of the bracket (D5/LD-02: `9 ⟌ 5` order), quotient row above the bar
// (zeros as written, D11), dividend inside the bracket, work rows below
// (products, differences, bring-down assemblies), active targets, and the
// remainder decoration when present (D12 — a visible marker, never an input).
//
// Reads only snapshot data: values, placements, the bracket geometry, and the
// decoration all arrive from the math domain's projection — this view performs
// no arithmetic, no value placement, no sign inference, and no per-operation
// branching.

export function LongDivisionWorkView({ snapshot }: { snapshot: LongDivisionWorkSnapshot }) {
  return (
    <div className="inline-flex flex-col gap-1 font-rpg text-2xl">
      {/* Decoration header — the remainder marker, rendered from the model's
          final-difference fact; the converter suppresses it when exact (D12). */}
      {snapshot.remainderDecoration !== null && (
        <div className="self-end font-pixel text-sm text-rpg-highlight">
          R{snapshot.remainderDecoration.value}
        </div>
      )}

      {/* Quotient row above the bar, aligned over the dividend. The spacer and
          transparent edge mirror the bracket's left geometry so the cells line
          up with the dividend row below. */}
      <div className="flex items-end">
        <span className="w-8" aria-hidden />
        <div className="border-l-2 border-transparent pl-1">
          <div className="flex items-end gap-1">
            {snapshot.quotientRow.map((cell, index) => (
              <WorkCell key={`quotient-${index}`} cell={cell} highlight />
            ))}
          </div>
        </div>
      </div>

      {/* Bracket: divisor rail left of the bar-and-edge; the bar (top border)
          and the short left edge wrap the dividend row only, as the written
          algorithm draws them. Work rows sit below, aligned to the dividend's
          columns. */}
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
              <div key={`work-${rowIndex}-${row.cycle}`} className="flex items-end gap-1">
                {row.cells.map((cell, index) => (
                  <WorkCell key={`work-${rowIndex}-${index}`} cell={cell} highlight />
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