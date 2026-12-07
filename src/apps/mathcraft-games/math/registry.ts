// Operation engine registry (decision D2): the single operation → engine map.
// Dependency direction: common ← operations ← registry ← {columnProjection, index}.
// Typed as an exhaustive Record keyed by the operation union, so a missing
// entry fails the TypeScript build (MOR-01 acceptance). Parity with
// SUPPORTED_OPERATIONS is additionally enforced by registry.test.ts; unknown
// or invalid keys at runtime resolve through validate-before-generate returning
// { ok:false, reason } — never a silent default.

import type { OperationEngine, OperationType } from './common';
import { additionEngine } from './addition';
import { divisionEngine } from './division';
import { multiplicationEngine } from './multiplication';
import { subtractionEngine } from './subtraction';

export const OPERATION_ENGINES: Record<OperationType, OperationEngine> = {
  addition: additionEngine,
  subtraction: subtractionEngine,
  multiplication: multiplicationEngine,
  division: divisionEngine,
};

/** Supported-operation keys derived from the registry (facade re-export surface). */
export const REGISTERED_OPERATIONS: readonly OperationType[] = Object.keys(OPERATION_ENGINES) as OperationType[];