# Math Domain

The math domain operates with a logic that is mostly independent of the game. In the future the math domain could be conditioned by input state and events to configure to the current game state or react to game-generated interactions. So far the math domain considers additions, subtractions, multiplications, and long division; however it must be designed as generic enough to be able to implement other problems such as fractions (out of scope in this version).

All operations use a unified multi-digit model where single digit operations are a degenerated version which should not be handled separately or as a special case. All the logic must be valid for single or multi-digits. The student can configure the digit count for each operand independently (typically 1–4 digits) and, where applicable, whether generated steps may or may not require carrying or borrowing. The first digit of each operand must be non-zero; the result size is not separately constrained by the configuration.

The problem set includes the following operation types:

- **Addition:** the student configures the digit count for each operand independently and whether generated addition steps may or may not require carrying. "Allowed" means a generated problem may or may not include that carry step; "required" means every generated problem includes at least one carry step; "forbidden" means no step produces a carry.
- **Subtraction:** the student configures the digit count for each operand independently and whether generated subtraction steps may or may not require borrowing. "Allowed" means a generated problem may or may not include that borrow step; "required" means every generated problem includes at least one borrow step; "forbidden" means no step requires borrowing.
- **Multiplication:** the student configures operand digit counts and whether the single-digit multiplication steps require carrying. The same carry modes apply as for addition.
- **Division:** the student configures the dividend digit count (1–4); the divisor is locked to 1 digit at launch (the config keeps its digit-count field, so widening later is a validation change, not a migration). The answer is the quotient; the remainder, when present, is the final subtraction step's value — the problem carries no separate remainder field. The remainder mode uses the same three values as carry/borrow with division-specific semantics: "Exact Only" (forbidden) means every generated problem divides evenly; "Allowed" means a remainder may or may not occur; "Required" means every generated problem has a remainder of at least 1. A divisor of 1 always divides evenly, so "Required" rejects-and-retries those draws within the attempt budget. Zero quotient digits are always allowed: when a partial dividend is below the divisor the quotient digit is 0, and the written work shows that zero as entered — never suppressed.

For generation behavior, the specific probability distribution is intentionally out of scope for this task. Random generation is acceptable as long as every generated problem satisfies the selected configuration. To avoid confusing repeated work for students, consecutive problems must not repeat the exact same operands; for example, `2 x 4` followed by `2 x 4` is not allowed, while `2 x 4` followed by `4 x 2` is allowed because the operands are not identical in sequence.

## Step-by-step Entry

For a multi-step problem, the student enters the full result of the next arithmetic operation, not only the digit that will be written in the answer row. For example, when the next operation is `3 x 4`, the expected input is `12`. The math experience places the `2` in the appropriate place value and carries the `1` automatically. The student is responsible for entering every operation step, including each multiplication and each addition of partial products.

For example, solving `23 x 34` involves the following student-entered operation results:

```text
23 x 34

3 x 4       = 12  (write 2; carry 1)
2 x 4 + 1   = 9
3 x 3       = 9
2 x 3       = 6

92 + 690
2 + 0       = 2
9 + 9       = 18  (write 8; carry 1)
6 + 1       = 7

Result: 782
```

The math domain supplies the current step's complete work state: its presentation-free step model is projected lazily into a render snapshot that specifies the operand, carry, partial-product, and result rows; each cell's place-value content and active state; and the position and operation of every operator line. Carries are aligned to their destination place in carry rows; the presentation may render those rows above the number row they apply to. Values may contain more than one digit, including a regrouped value such as `14` in the ones place. The presentation renders this supplied work without calculating or repositioning values. For subtraction, intermediate snapshots show regrouping; the completed snapshot restores the original operands so the student can review the complete problem and result.

After a correct step, the math domain advances its cursor; the re-projected snapshot already contains the accepted result in its correct place and reflects any resulting carry or regrouping. The presentation does not decide where to place the entered value. A wrong answer is highlighted in red briefly, then discarded; the same snapshot remains active and can be retried. Wrong answers do not cancel the problem or prevent a later correct answer.

When the final step is correct, the completed answer is highlighted in green. The completed answer triggers the game’s combat presentation, including the enemy-defeat animation when appropriate. The **Next** control becomes available after that presentation, allowing the student to review the completed work before advancing to the next problem or enemy.

## Two-Layer Contract: Step Model → Projection

The fused snapshot is no longer presented as the sole domain output. Generation and rendering are separated into two layers connected by a pure projection boundary.

**Layer 1 — the presentation-free step model.** Each operation is an `OperationEngine` registered in an exhaustive registry (`math/registry.ts`). Engines produce an ordered `StepModel` per problem. `MathStep` is a family-discriminated union with a shared core: every step carries the operation class the student answers (`operation`), the full input value (`expected`), a semantic place-value anchor (`place` — never a display index), and the step's structural role (`MathStepRole`). The column member adds the digit written once resolved (`writtenDigit`), regrouping facts (`incomingCarry`, `carryOut`, `borrow`), and the combined operand digits; the division member adds cycle facts only (`cycle`, `phase` — quotient/product/difference/bring-down) and never carries column fields. Families never see each other's fields. Column steps run least-significant-first within phases; division steps run most-significant-first in uniform cycles — both are flat ordered lists the lifecycle cursor walks. Auto-placed terminal carries — a final addition column carry becoming the answer's leading digit, or a partial product's final carry — are model facts (`TerminalCarryFact`), never student steps; division problems carry none (the remainder is a student step and the quotient is never auto-placed). The model contains no display geometry: no matrix cells, row kinds, operator-line positions, or display indices. The registry also supplies view metadata (human label, operator symbol, declared layout kind), config validation, generation, step construction, and arithmetic verification. Engines expose no damage or hit-value concept; combat weighting is a balance concern in `math/tuning.ts`.

**Layer 2 — lazy family projection.** Render state is never materialized at generation time. A pure converter projects `(problem, cursor) → render snapshot` on demand; the lifecycle keeps the current cursor's projection and re-projects as the cursor advances. The column-family converter (`math/columnProjection.ts`) owns all placement knowledge for its family: column widths, carry-row presence and placement, partial-product row structure, operator-line positions, adjusted-minuend regrouping rendering, terminal-carry auto-placement, and converter-output geometry validation (matrix rectangularity, operator-line bounds, progression shape, final-answer text consistency). The long-division converter (`math/longDivisionProjection.ts`) owns the same knowledge for its family: bracket geometry, divisor-rail cells, quotient-row alignment to dividend places, work-row layout (the pre-laid-out 2n row set — a product row plus the merged partial-dividend row per non-final cycle, and a product row plus the remainder row in the final cycle), partial-dividend assembly rendering (the previous difference digits plus the brought-down digit), subtraction operator-line facts (one bar per product row), the cell-state emission discipline (`skip` marks unused positions only; pending in-span cells are faint empties), active-target placement, and the completed-only remainder decoration with exact-division suppression. The divisor-left visual order is converter placement knowledge — the model keeps arithmetic notation (`left` = dividend, `right` = divisor) — and the division engine's `':'` operator symbol stays inert metadata: the long-division view draws the bracket as layout structure, and its subtraction bars render the subtraction engine's symbol through the registry, never the division symbol. Repeated projections at the same cursor deep-equal; nothing is cached.

Render snapshots carry a **layout tag** (`layout`). Per decision D5 the tag lives on the render snapshot only — produced by the family converter at projection time, consumed by the view dispatcher to route to the matching work view — and is never carried on `GeneratedProblem`, keeping domain problems layout-agnostic. `RenderSnapshot` is a discriminated union over layout kinds; a single bloated universal snapshot type is excluded by design. The union has two members:

```typescript
export type LayoutKind = 'column' | 'longDiv';

export type RowType = 'number' | 'carry';
export type OperationType = 'addition' | 'subtraction' | 'multiplication' | 'division';

export type MatrixCell =
  | { kind: 'skip' }
  | { kind: 'empty'; active: boolean }
  | { kind: 'value'; value: number };

export interface OperatorLine {
  /**
   * Zero-based index of the row this operator line follows — a `problemMatrix`
   * row for the column family, a `workRows` entry for long division.
   */
  afterRow: number;
  operation: OperationType;
}

/** Structural role a step plays in the written work. */
export type MathStepRole =
  | { kind: 'column' }
  | { kind: 'partial-product'; partialIndex: number; lastInPartial: boolean }
  | { kind: 'long-division' };

/** Shared core every step member carries — the only fields lifecycle and tuning read. */
interface MathStepCore {
  operation: OperationType;
  /** The single number the student enters for this step. */
  expected: number;
  /** Semantic place-value anchor: 0 = ones, 1 = tens, ... never a display index. */
  place: number;
  role: MathStepRole;
}

/** Column-family step: the written-column contract. */
export interface ColumnStep extends MathStepCore {
  /** The digit written into this step's place once resolved. */
  writtenDigit: number;
  incomingCarry: number;
  carryOut: number;
  borrow: boolean;
  leftDigit: number;
  rightDigit: number;
}

/** Division step phases: Divide → Multiply → Subtract → Bring Down, per cycle. */
export type DivisionStepPhase = 'quotient' | 'product' | 'difference' | 'bring-down';

/** Division-family step: cycle facts only — no carry/borrow/operand-digit fields. */
export interface DivisionStep extends MathStepCore {
  /** Zero-based cycle index; cycles are uniform, one per dividend digit. */
  cycle: number;
  /** Which phase of the cycle this step performs. */
  phase: DivisionStepPhase;
}

/** Presentation-free ordered step model union; families never see each other's fields. */
export type MathStep = ColumnStep | DivisionStep;

/** Auto-placed leading digit from a final-step carry; never a student step. */
export type TerminalCarryFact =
  | { kind: 'answer'; value: number; place: number }
  | { kind: 'partial-product'; value: number; place: number; partialIndex: number };

/** Presentation-free ordered step model of one generated problem. */
export interface StepModel {
  steps: readonly MathStep[];
  terminalCarries: readonly TerminalCarryFact[];
}

/** Layout-tagged column-family render snapshot, produced by projection. */
export interface ColumnWorkSnapshot {
  /** Routing tag identifying the presentation family that produced this snapshot. */
  layout: 'column';
  /** Zero-based active step index; null when the problem is complete. */
  stepIndex: number | null;
  /** Semantic identity of the problem; does not control rendered signs. */
  problemOperation: OperationType;
  /** Operation class of the active calculation, used for math-event rules. */
  stepOperation: OperationType | null;
  /** Number of leading matrix rows that are the original problem operands. */
  operandCount: number;
  /** Full value the student must enter for this step; null when complete. */
  expected: number | null;
  /** Row kind for each matrix row, in the same order as problemMatrix. */
  rowTypes: readonly RowType[];
  /** Rectangular matrix, ordered top-to-bottom and most-significant-first. */
  problemMatrix: readonly (readonly MatrixCell[])[];
  /** Explicit operator/rule lines between matrix rows. */
  operatorLines: readonly OperatorLine[];
}

/**
 * Row kind of a rendered work row below the bar: the per-cycle product, the
 * merged partial-dividend row (difference digits + brought-down digit), or the
 * final cycle's standalone difference (the remainder).
 */
export type LongDivisionWorkRowKind = 'product' | 'partial-dividend' | 'difference';

/** One rendered row below the bar: its kind, owning cycle, and place-aligned cells. */
export interface LongDivisionWorkRow {
  kind: LongDivisionWorkRowKind;
  /** Cycle index the row belongs to (converter placement fact). */
  cycle: number;
  /** Place-aligned cells, most-significant-first; reuses MatrixCell. */
  cells: readonly MatrixCell[];
}

/**
 * The remainder decoration: a visible marker rendered from the model's
 * final-difference fact — never derived from, checked against, or enterable
 * by the student. `placement` is the fixed decoration position: beside the
 * quotient row — right side, same visual line.
 */
export interface RemainderDecoration {
  value: number;
  placement: 'quotient-row';
}

/** Layout-tagged long-division render snapshot, produced by projection. */
export interface LongDivisionWorkSnapshot {
  /** Routing tag identifying the presentation family that produced this snapshot. */
  layout: 'longDiv';
  stepIndex: number | null;
  problemOperation: OperationType;
  stepOperation: OperationType | null;
  expected: number | null;
  /** Divisor digits on the left bracket rail — always resolved, never active. */
  divisorRail: readonly MatrixCell[];
  /** One cell per dividend-digit position, MSB-first, above the dividend; zeros as written. */
  quotientRow: readonly MatrixCell[];
  /** Dividend digits inside the bracket — static for the whole problem, never mutated. */
  dividendRow: readonly MatrixCell[];
  /**
   * Ordered rows below the bar — 2 per dividend digit: a product row plus the
   * merged partial-dividend row per non-final cycle, and a product row plus
   * the standalone difference (remainder) row in the final cycle.
   */
  workRows: readonly LongDivisionWorkRow[];
  /**
   * Subtraction bars, one per product row (`afterRow` indexes `workRows`) —
   * converter facts the view renders through the shared operator-line
   * convention, never inferred from step data.
   */
  operatorLines: readonly OperatorLine[];
  /**
   * Non-null only on the completed snapshot with remainder > 0 (never R0);
   * renders beside the quotient row.
   */
  remainderDecoration: RemainderDecoration | null;
}

/** Render snapshots form a discriminated union keyed on layout kind. */
export type RenderSnapshot = ColumnWorkSnapshot | LongDivisionWorkSnapshot;
```

The student enters the expected value for the active step. A correct answer advances the lifecycle cursor; the re-projected snapshot contains the accepted result and all resulting carries or regrouping already placed. An incorrect answer leaves the current snapshot unchanged.

These fields describe different semantic scopes; neither is a rendering instruction:

- `problemOperation` identifies the overall problem, such as multiplication. It remains unchanged throughout that problem and is useful to domain logic that needs to classify the problem as a whole.
- `stepOperation` identifies the kind of calculation the student is currently answering. It is used by math-event rules, such as assigning different damage to multiplication steps and addition steps. It is `null` when there is no active step.
- `operatorLines` is the sole source for which signs or operation lines the view displays and where they appear. The view must not infer signs from either operation field. Both snapshot members carry the field: column entries sit between matrix rows, and long-division entries are subtraction bars — one per product row, with `afterRow` indexing `workRows`.

For example, while solving `23 x 34`, `problemOperation` remains `multiplication`. Its primary `operatorLines` entry renders `x` between the operand rows, and another entry renders `+` before the partial-product sum. During the digit-by-digit products, `stepOperation` is `multiplication`; during the partial-product addition, it is `addition`. Thus `stepOperation` is not a display sign, and `operatorLines` do not determine math-event behavior.

The snapshot has no separate row or column counts. Its dimensions are the lengths of `rowTypes`, `problemMatrix`, and the matrix rows. `rowTypes.length` must equal `problemMatrix.length`; every row must have the same number of cells.

### Matrix Cells

- `skip` means the row has no cell at that place. A renderer may omit it or reserve its grid position, but must not treat it as zero.
- `empty` means the place is part of the work but has no value yet. `active: true` marks a place that will be populated when the current expected answer is accepted. A step may mark multiple cells active, such as a written value and its carry.
- `value` is an actual non-negative integer at that place. Zero is a value, not an empty cell. A value is not limited to one digit: `14` in the ones place means fourteen ones.

Columns run from most significant to least significant. Every row is aligned to the same place values. A cell value may be wider than one digit; the renderer controls how that value fits its cell. It must not split, normalize, or move the value to another column.

`number` rows use the normal number presentation. `carry` rows use the carry presentation. Carry rows are included only when the problem has a non-zero carry to show; their shape stays fixed across snapshots for that problem. Subtraction represents regrouping directly in the adjusted minuend row, so a borrow by itself does not require a separate carry row.

The first `operandCount` rows are exactly the original problem's operand rows and have type `number`. Current generated problems use two operands; the row contract permits a future problem to have more. The primary operator line follows those rows. Additional operator lines are explicit in `operatorLines`; for example, multi-digit multiplication has an addition line before the final sum. Operator lines do not count as matrix rows.

Carry rows are aligned with the destination place of each carry. Their row positions and cell values are part of the snapshot, and the row structure does not change between snapshots for the same problem. A carry row may be present before its values are revealed; cells without a carry are `skip` or `empty` as appropriate. The renderer may style and position the row above the number row whose calculation consumes those carries, but it does not calculate the association.

### Snapshot Progression

For an active snapshot with `stepIndex: N`:

- All steps with indexes less than N are resolved and their effects are represented in the matrix.
- The current step's required input is `expected`.
- The matrix marks the cell or cells to be populated by accepting this answer with `kind: 'empty'` and `active: true`.
- Later work remains empty or skipped as specified by the matrix.

When the answer is accepted, the next snapshot contains the entered result in its already-determined place, along with all resulting carries or regrouping. The presentation does not place the input or compute its effects. A wrong or invalid answer does not change the snapshot. `expected` is the answer-checking value; it is independent of the matrix representation, and the presentation does not validate consistency between them.

After the final step, the completed snapshot has `stepIndex: null`, `stepOperation: null`, and `expected: null`. Its matrix shows the complete answer and all review work. For subtraction, intermediate snapshots show the regrouped minuend; the completed snapshot restores the original operands while retaining the completed difference, as required by this document.

## Problem Types

### Addition

The matrix begins with one `number` row for each operand, followed by the result work. The primary operator line is addition and appears after the operand rows. A carry row, when needed, contains non-terminal carry values aligned with the places into which they carry. A carry produced by the final entered column is written directly into the leading place of the answer row; it is not duplicated in a carry row. The answer row contains the written values by place. The current step's active targets may include both the answer place and a carry place.

For example, in `23 + 19`, the ones step expects `12`. After it is accepted, the next snapshot has `2` in the answer's ones place and `1` in the carry row at the tens place. The tens step uses that carry; after it is accepted, the completed answer row contains `42`.

Addition supports an `operandCount` greater than two. Each operand has its own leading number row; the primary operator line follows all operand rows. The snapshot supplies the complete column state and expected input for each step.

### Subtraction

Subtraction has two original operand rows and a result row. The primary operator line is subtraction. Steps proceed from least-significant place to most-significant place.

Regrouping is reflected in the minuend row itself. When a step borrows, the next snapshot shows the reduced value in the source place and the increased value in the current place. A cell can therefore contain a value such as `14` in the ones place. Any chain of borrowing through zero places is fully reflected in the matrix; the renderer neither detects nor performs it.

For `94 - 49 = 45`, the snapshots progress as follows. Bracketed columns are most-significant-first; `[x]` is `skip`, `[ ]` is `empty`, `[n]` is `value(n)`, and `*` marks an active empty cell.

```text
Active step 0; expected 5
number  [9][4]
number  [4][9]
        - -----
number  [ ][ ]*

Active step 1; expected 4 (after step 0 is accepted)
number  [8][14]
number  [4][9]
        - -----
number  [ ]*[5]

Complete
number  [9][4]
number  [4][9]
        - -----
number  [4][5]
```

The intermediate minuend `[8][14]` records the regrouping: one ten was removed from the tens place and ten ones were added to the ones place. The completed snapshot restores `[9][4]` for review.

### Multiplication

The matrix begins with the two original operand rows and a multiplication operator line. A one-digit right operand has one final result row and does not need a separate partial-product row. If a multi-digit left operand produces a non-zero carry before its final digit step, that carry is shown in a carry row aligned with the destination column, where it is consumed by the next digit step. The carry row remains in the matrix throughout the problem. A carry from the final digit step is instead written into the leading place of the result row. The result can be wider than the operands, and the matrix includes the required leading place. For example, the active step for `3 x 9` expects `27`; when accepted, the result row contains `2` in the tens place and `7` in the ones place.

When the right operand has multiple digits, the work includes one shifted partial-product number row for each right-operand digit, ordered from least significant to most significant, followed by the final sum row. Carries passed between digit steps while calculating a partial product are represented by its associated carry row when any are non-zero. The final carry of a partial product is represented in that partial-product number row. Carries generated while adding the partial products are represented by a carry row associated with the final sum. The addition operator line before the final sum is present in `operatorLines`.

During active work, a partial product's carry-row values remain visible while that partial product is being calculated, then are cleared when the next partial product begins. All partial-product carry values are cleared while the final sum is active, so completed carries are not mistaken for inputs to later work. The completed review snapshot restores all carry values. Carry row positions remain fixed across every snapshot.

For `87 x 72 = 6264`, the completed matrix has four columns, aligned from thousands to ones:

```text
number  [x][x][8][7]
number  [x][x][7][2]
        x ---------
carry   [x][x][1][x]
number  [x][1][7][4]
carry   [x][4][x][x]
number  [6][0][9][0]
        + ---------
carry   [x][1][x][x]
number  [6][2][6][4]
```

The partial-product rows represent `174` and `609` shifted one place. Carry values are aligned with their destination places. A cell marked `skip` is not a value and contributes nothing to the displayed row; a zero digit inside a partial product, such as the tens digit in `609`, is `value(0)`. A place left unused by shifting a partial product is `skip`.

The number of rows depends on the right operand's digit count and on which carry rows are required by the problem. The matrix width is the number of aligned places needed by the complete work, including the final product. The snapshot supplies the exact dimensions, rows, cell values, and operator-line positions; the renderer does not calculate them.

#### Single-Digit and One-by-One Cases

Single-digit problems use the same snapshot contract and row rules as multi-digit problems. A one-digit product may need an additional leading place for its result as happened with any other multi-digit problem. The same as with the last digit operand in multi-digit problems, it does not need a separate carry row when no later digit step consumes a carry:

```text
Active step; expected 27
number  [x][3]
number  [x][9]
        x -----
number  [ ][ ]*

Complete
number  [x][3]
number  [x][9]
        x -----
number  [2][7]
```

For `1 x 1`, no extra place or carry row is needed:

```text
Active step; expected 1
number  [1]
number  [1]
        x ---
number  [ ]*

Complete
number  [1]
number  [1]
        x ---
number  [1]
```

However this is the same for any single product that results in 9 or less, so 1x1 is not really a special case. In multi-digit multiplication or additions, if the last digit operation also results in less than 9, no extra digits are needed in the results. The global rule for the number of columns in the matrix cell is the length of the result; for instance, 10x10 results in 100 so we only need three columns, while 50x50 is 2500 and we need four. Neither the single digit or a 1x1 case should need special care or handling.

### Division

Long division renders in the bracket layout: the divisor sits on the rail left of the bracket, the dividend inside it, and the quotient row above the horizontal bar — `3 ⟌ 458` reads "3 into 458", and the completed problem `3 ⟌ 458 = 152 R2` shows the quotient `152` with the remainder marker `R2` beside the quotient row. The divisor-left visual order is converter placement knowledge: the model keeps arithmetic notation (`left` = dividend, `right` = divisor). The long-division view draws the bracket as layout structure and renders subtraction bars from the snapshot's `operatorLines` facts — one bar after every product row, through the shared operator-line convention — while the engine's `':'` symbol stays inert metadata, because the bars render the subtraction engine's symbol through the registry.

Steps proceed **most-significant-first** in uniform cycles — one per dividend digit — so an n-digit dividend produces exactly 4n − 1 student steps: three quotient/product/difference steps per cycle, plus a bring-down for every cycle except the final one. (The column family proceeds least-significant-first; both are flat ordered lists the lifecycle cursor walks.) Each cycle performs:

1. **Divide** — the quotient digit for this position (0–9; zeros are always allowed and shown as written).
2. **Multiply** — quotient digit × divisor; may be two digits (e.g. `15`).
3. **Subtract** — current partial dividend − product. In the final cycle this value **is** the remainder.
4. **Bring Down** — the next dividend digit, entered by the student; omitted in the final cycle. The assembled partial dividend is rendered by the converter, never entered.

For `458 ÷ 3 = 152 R2`, the student-entered steps are:

```text
cycle 1:  q=1 (4÷3)   product=3 (1×3)   difference=1 (4−3)   bring down 5   → partial 15
cycle 2:  q=5 (15÷3)  product=15        difference=0 (15−15) bring down 8   → partial 08
cycle 3:  q=2 (8÷3)   product=6 (2×3)   difference=2 (8−6)  ← remainder; no bring-down
```

When a partial dividend is below the divisor (leading or mid-problem), the quotient digit is 0: product 0, difference = partial dividend, and the bring-down continues — the cycle count stays uniform. A zero inside the dividend simply makes a bring-down step expect `0`.

The snapshot member (`LongDivisionWorkSnapshot`) carries the dispatcher/lifecycle parity fields (`stepIndex`, `problemOperation`, `stepOperation`, `expected`) plus six structural facts: `divisorRail` (always-resolved divisor digits, never active), `quotientRow` (one cell per dividend-digit position, MSB-first, zeros as written), `dividendRow` (static resolved digits inside the bracket — never mutated by partial-dividend assembly), `workRows` (the pre-laid-out 2n rows below the bar — a product row plus the merged partial-dividend row per non-final cycle, and a product row plus the standalone difference (remainder) row in the final cycle; each row carries its kind `product` | `partial-dividend` | `difference`, a cycle index, and place-aligned cells from the model's semantic place anchors), `operatorLines` (one `{ afterRow, operation: 'subtraction' }` entry per product row, `afterRow` indexing `workRows` — the sole source for where the subtraction bars render), and `remainderDecoration` (`{ value, placement } | null`, placement `quotient-row`). Exactly one active target cell exists across the whole snapshot on an active step.

Work rows are pre-laid-out from the first snapshot: every row exists with its full in-span skeleton, and values fill into the pre-drawn rows as steps resolve — rows never appear mid-session, matching the column family's all-rows-laid-out convention. The cell-state convention is shared with the column family: `skip` marks unused positions only, never "not yet progressed"; a pending in-span cell at a model-known place is a faint `empty`; the single `active` empty marks the target the current answer populates (an active multi-digit value's leading digits stay faint, and the anchor is the value's ones place). The difference step has no standalone row outside the final cycle — its digits render inside the merged partial-dividend row, so the row set stays 2n while the step sequence (4n − 1) is unchanged.

The remainder decoration is a visible marker only — never an input — and appears **only on the completed snapshot** when the remainder is positive, rendered **beside the quotient row** (right side, same visual line): the remainder is final once the last difference step resolves, so mid-work snapshots never show a stale `R` value, and exact divisions suppress the marker entirely (never `R0`). The suppression logic lives in the converter, so the view never sees an `R0` case.

For `458 ÷ 3`, the completed work reads (bracketed columns are most-significant-first; `[x]` is `skip`, `[n]` is `value(n)`; `−` is a subtraction bar from `operatorLines`):

```text
          × [1][5][2]  R2    quotient row; R2 is the decoration (completed snapshot only)
            ___________
rail [3]   | [4][5][8]
work          [3][x][x]      product 1×3
              − -----        subtraction bar
work          [1][5][x]      partial dividend: 1 + 5
work          [x][1][5]      product 5×3
              − -----        subtraction bar
work          [x][0][8]      partial dividend: 0 + 8
work          [x][x][6]      product 2×3
              − -----        subtraction bar
work          [x][x][2]      difference 8−6 = remainder
```

The `×` glyph left of the quotient row is static view chrome (it marks that the divisor is multiplied by the quotient) — view decoration only, never a snapshot fact, never an input.

The quotient is the problem's `result` (`152`); the remainder `2` is the final difference step's expected value, which the decoration displays as a marker.

### Presentation Boundary

The presentation receives the projected render snapshot and routes it by layout tag: a dispatcher (`ProblemWorkDisplay`) selects the matching work view from an exhaustive strategy map keyed on the layout kind — a new layout kind without a renderer fails the build — and the work views render their family's snapshot member: the column work view (`ColumnWorkView`) renders the matrix, row types, active cells, and operator lines; the long-division work view (`LongDivisionWorkView`) renders the bracket, divisor rail, quotient row (with its static `×` chrome and the remainder decoration beside it), work rows, and the subtraction operator-line bars. Both views draw operator lines through one shared renderer (gutter symbol + rule), so the convention stays identical across families. The strategy map is typed per layout: each renderer receives exactly its own snapshot member. Header labels and operator symbols are engine metadata read through the registry, never per-operation maps hardcoded in the view. It may choose the visual treatment for skipped cells and the size or alignment of multi-digit cell values. Neither the dispatcher nor the work views do:

- calculate a carry, borrow, regrouping, partial product, or result;
- decide which place receives a student's input;
- assemble or shift operands, partial products, or the final answer;
- derive the expected answer from the matrix, or check matrix consistency;
- infer operator-line positions or carry-row positions from operation-specific rules;
- branch per operation beyond the dispatcher's strategy-map lookup and engine-metadata reads.

The presentation may highlight resolved values in work rows to distinguish accepted work from the original operands. Carry rows retain their separate carry styling, and active empty cells retain their active-target styling.

Answer validation compares the student's submitted integer with `expected`. On a match, the math domain advances to the next snapshot; on a mismatch, it retains the current snapshot for retry.