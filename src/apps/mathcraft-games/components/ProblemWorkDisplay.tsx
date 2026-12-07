import type { ComponentType } from 'react';
import type { LayoutKind, RenderSnapshot } from '../math/common';
import type { ProblemLifecycleState } from '../math/lifecycle';
import { OPERATION_ENGINES } from '../math/registry';
import { ColumnWorkView } from './ColumnWorkView';
import { LongDivisionWorkView } from './LongDivisionWorkView';

// Dispatcher for written-work rendering (MOR-06): reads the layout tag off the
// projected snapshot from lifecycle state and routes to the matching work view
// through an exhaustive strategy map — a new layout kind without a renderer
// fails the build. The dispatcher computes nothing itself: no arithmetic, no
// value placement, no sign inference, and no per-operation branching beyond
// engine-metadata lookups. Values, active targets, placements, and decoration
// stay owned by the math domain's projection.

interface ProblemWorkDisplayProps {
  lifecycle: ProblemLifecycleState;
}

/** Per-layout props: each renderer receives exactly its own snapshot member. */
type WorkViewProps<K extends LayoutKind> = { snapshot: Extract<RenderSnapshot, { layout: K }> };

/** Exhaustive layout-kind strategy map: a missing renderer fails tsc. */
const WORK_VIEWS: { [K in LayoutKind]: ComponentType<WorkViewProps<K>> } = {
  column: ColumnWorkView,
  longDiv: LongDivisionWorkView,
};

export function ProblemWorkDisplay({ lifecycle }: ProblemWorkDisplayProps) {
  const { snapshot } = lifecycle;
  const label = OPERATION_ENGINES[snapshot.problemOperation].label.toUpperCase();
  // The layout tag picks the entry; the cast widens the per-layout entry type
  // back to the union the dispatcher holds — sound because each entry accepts
  // exactly its own snapshot member, which the routing tag guarantees.
  const WorkView = WORK_VIEWS[snapshot.layout] as ComponentType<WorkViewProps<LayoutKind>>;

  return (
    <div className="flex min-w-0 flex-col items-center gap-3 overflow-x-auto rounded border border-rpg-border bg-rpg-slot p-4">
      <div className="flex w-full items-center justify-between border-b border-rpg-border pb-2">
        <span className="font-pixel text-xs text-rpg-text">{label}</span>
      </div>

      <WorkView snapshot={snapshot} />
    </div>
  );
}