import type { OperationType } from '../math/common';
import { OPERATION_ENGINES } from '../math/registry';

// Shared operator-line renderer (P9): gutter symbol + rule — one convention
// across both work families. The symbol is engine metadata read through the
// registry (the addition line inside multiplication problems, the subtraction
// bars of long division), never a sign the view infers.

export function OperatorLineView({ operation }: { operation: OperationType }) {
  const symbol = OPERATION_ENGINES[operation].operatorSymbol;
  return (
    <div className="flex items-center gap-1" aria-hidden>
      <span className="w-6 text-center font-pixel text-sm text-rpg-text-dim">{symbol}</span>
      <span className="flex-1 border-t-2 border-rpg-border-light" />
    </div>
  );
}