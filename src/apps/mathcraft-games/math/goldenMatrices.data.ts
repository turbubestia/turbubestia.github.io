// FROZEN GOLDEN CAPTURES — Phase 0 regression net for the math-operation refactor.
//
// Captured 2026-12-05 from commit c1274ee (pre-refactor code) via the public
// facade (generateProblem): forced-pair random sources for the structural case
// matrix and createSeededRandom for the config matrix. These literals are the
// executable contract for render output and generation sequences.
//
// DO NOT EDIT by hand. If — and only if — a behavior change is deliberately
// accepted, re-capture with the same harness shape and review the diff cell by
// cell. Golden drift during Phases 0–2 is a tripwire, not noise.
//
// Long-division captures (GOLDEN_LONG_DIVISION_FIXED_CASES /
// GOLDEN_LONG_DIVISION_SYNCED_CASES) were added 2026-12-06 on branch
// long-division via the same harness shape: forced-pair random sources for the
// structural matrix, createSeededRandom for the remainder-mode matrix, and the
// layout-routed acquisition seam stripping the routing tag. The extension is
// additive-only — the frozen +/−/× literals above are untouched (LD-09).

import type { ColumnWorkSnapshot, LongDivisionWorkSnapshot, ProblemConfig } from './common';

/**
 * Golden literals freeze the pre-tag CONTENT contract: Phase 0 captured
 * snapshots before the layout routing tag existed. Acquisition strips the tag
 * (see goldenMatrices.test.ts) so asserted values stay byte-identical across
 * phases; tag presence is asserted separately there.
 */
export type GoldenSnapshotBody = Omit<ColumnWorkSnapshot, 'layout'>;

/**
 * Division captures follow the same tag-stripping discipline in a fresh
 * parallel list with their own body type (the long-division family member).
 */
export type GoldenLongDivisionSnapshotBody = Omit<LongDivisionWorkSnapshot, 'layout'>;

export interface GoldenFixedCase {
  id: string;
  config: ProblemConfig;
  pair: readonly [number, number];
  snapshots: readonly GoldenSnapshotBody[];
}

export interface GoldenLongDivisionFixedCase {
  id: string;
  config: ProblemConfig;
  pair: readonly [number, number];
  snapshots: readonly GoldenLongDivisionSnapshotBody[];
}

export interface GoldenSeededCase {
  id: string;
  config: ProblemConfig;
  seed: number;
  /** Accepted operand triples captured sequentially from one seeded source. */
  draws: readonly { left: number; right: number; result: number }[];
}

export const GOLDEN_FIXED_CASES: readonly GoldenFixedCase[] = [
  {
    id: "addition-single-digit-carry",
    config: {
      "operation": "addition",
      "leftDigits": 1,
      "rightDigits": 1
    },
    pair: [8, 7],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 15,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "addition",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "addition-no-carry",
    config: {
      "operation": "addition",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [24, 35],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 9,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 5,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 9
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "addition",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "addition-uneven-lengths",
    config: {
      "operation": "addition",
      "leftDigits": 1,
      "rightDigits": 2
    },
    pair: [5, 97],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 12,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 10,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 2
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "addition",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 2
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "addition-interior-and-terminal-carry",
    config: {
      "operation": "addition",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [36, 97],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 13,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 13,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 3
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "addition",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 3
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "addition-carry-chain",
    config: {
      "operation": "addition",
      "leftDigits": 3,
      "rightDigits": 1
    },
    pair: [999, 1],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 10,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 10,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 0
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "addition",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 10,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 0
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "addition",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 0
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "subtraction-no-borrow",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [45, 23],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 2
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "subtraction",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 5
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 2
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      }
    ],
  },
  {
    id: "subtraction-regroup-mid-problem",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [94, 49],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 5,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 4,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 14
            }
          ],
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "subtraction",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      }
    ],
  },
  {
    id: "subtraction-borrow-through-zero",
    config: {
      "operation": "subtraction",
      "leftDigits": 3,
      "rightDigits": 1
    },
    pair: [100, 1],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 9,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 0
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 9,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 10
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 9
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 0,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 10
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "subtraction",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 0
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 9
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      }
    ],
  },
  {
    id: "subtraction-multi-level-borrow",
    config: {
      "operation": "subtraction",
      "leftDigits": 3,
      "rightDigits": 2
    },
    pair: [302, 47],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 5,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 5,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 12
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 12
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "subtraction",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 5
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      }
    ],
  },
  {
    id: "subtraction-tens-borrow",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [60, 36],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 4,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "subtraction",
        "stepOperation": "subtraction",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 10
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "subtraction",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "subtraction"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-1x1-degenerate",
    config: {
      "operation": "multiplication",
      "leftDigits": 1,
      "rightDigits": 1
    },
    pair: [1, 1],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 1,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-single-row-product",
    config: {
      "operation": "multiplication",
      "leftDigits": 1,
      "rightDigits": 1
    },
    pair: [3, 9],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 27,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 7
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-single-row-no-carry-row",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 1
    },
    pair: [12, 3],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 6,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 3,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 6
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-single-row-carry-row",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 1
    },
    pair: [39, 3],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 27,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 11,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 7
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-partial-products-no-carries",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [12, 13],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 6,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 3,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 3,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 1,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 4,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 6,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 5,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 5,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 6
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 6,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 1,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 6
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "number",
          "number",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 3
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 3
            },
            {
              "kind": "value",
              "value": 6
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 6
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 3,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-full-partial-products",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [87, 72],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 14,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 17,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 49,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 3,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 60,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 4,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 4,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 5,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 16,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 6,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 2,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 7,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 6,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "value",
              "value": 7
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 2
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 4
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 0
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 6
            },
            {
              "kind": "value",
              "value": 4
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      }
    ],
  },
  {
    id: "multiplication-phase-b-terminal-carry",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2
    },
    pair: [19, 59],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 81,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 1,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 17,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 2,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 45,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 3,
        "problemOperation": "multiplication",
        "stepOperation": "multiplication",
        "operandCount": 2,
        "expected": 9,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 4,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 1,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 5,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 12,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": false
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 1
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": 6,
        "problemOperation": "multiplication",
        "stepOperation": "addition",
        "operandCount": 2,
        "expected": 11,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "empty",
              "active": true
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 1
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      },
      {
        "stepIndex": null,
        "problemOperation": "multiplication",
        "stepOperation": null,
        "operandCount": 2,
        "expected": null,
        "rowTypes": [
          "number",
          "number",
          "carry",
          "number",
          "carry",
          "number",
          "carry",
          "number"
        ],
        "problemMatrix": [
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "value",
              "value": 9
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 8
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 7
            },
            {
              "kind": "value",
              "value": 1
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 4
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 9
            },
            {
              "kind": "value",
              "value": 5
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "skip"
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "skip"
            },
            {
              "kind": "skip"
            }
          ],
          [
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 1
            },
            {
              "kind": "value",
              "value": 2
            },
            {
              "kind": "value",
              "value": 1
            }
          ]
        ],
        "operatorLines": [
          {
            "afterRow": 1,
            "operation": "multiplication"
          },
          {
            "afterRow": 5,
            "operation": "addition"
          }
        ]
      }
    ],
  },
];

export const GOLDEN_SYNCED_CASES: readonly GoldenSeededCase[] = [
  {
    id: "addition-carry-allowed",
    config: {
      "operation": "addition",
      "leftDigits": 2,
      "rightDigits": 2
    },
    seed: 101,
    draws: [
      {
        "left": 34,
        "right": 49,
        "result": 83
      },
      {
        "left": 97,
        "right": 46,
        "result": 143
      },
      {
        "left": 72,
        "right": 22,
        "result": 94
      }
    ],
  },
  {
    id: "addition-carry-required",
    config: {
      "operation": "addition",
      "leftDigits": 2,
      "rightDigits": 2,
      "carryMode": "required"
    },
    seed: 202,
    draws: [
      {
        "left": 38,
        "right": 64,
        "result": 102
      },
      {
        "left": 47,
        "right": 73,
        "result": 120
      },
      {
        "left": 34,
        "right": 26,
        "result": 60
      }
    ],
  },
  {
    id: "addition-carry-forbidden",
    config: {
      "operation": "addition",
      "leftDigits": 2,
      "rightDigits": 2,
      "carryMode": "forbidden"
    },
    seed: 303,
    draws: [
      {
        "left": 34,
        "right": 31,
        "result": 65
      },
      {
        "left": 64,
        "right": 35,
        "result": 99
      },
      {
        "left": 62,
        "right": 22,
        "result": 84
      }
    ],
  },
  {
    id: "subtraction-borrow-allowed",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2
    },
    seed: 404,
    draws: [
      {
        "left": 45,
        "right": 43,
        "result": 2
      },
      {
        "left": 49,
        "right": 34,
        "result": 15
      },
      {
        "left": 67,
        "right": 50,
        "result": 17
      }
    ],
  },
  {
    id: "subtraction-borrow-required",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2,
      "borrowMode": "required"
    },
    seed: 505,
    draws: [
      {
        "left": 63,
        "right": 29,
        "result": 34
      },
      {
        "left": 95,
        "right": 28,
        "result": 67
      },
      {
        "left": 93,
        "right": 57,
        "result": 36
      }
    ],
  },
  {
    id: "subtraction-borrow-forbidden",
    config: {
      "operation": "subtraction",
      "leftDigits": 2,
      "rightDigits": 2,
      "borrowMode": "forbidden"
    },
    seed: 606,
    draws: [
      {
        "left": 52,
        "right": 20,
        "result": 32
      },
      {
        "left": 77,
        "right": 16,
        "result": 61
      },
      {
        "left": 59,
        "right": 51,
        "result": 8
      }
    ],
  },
  {
    id: "multiplication-carry-allowed",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2
    },
    seed: 707,
    draws: [
      {
        "left": 55,
        "right": 46,
        "result": 2530
      },
      {
        "left": 91,
        "right": 85,
        "result": 7735
      },
      {
        "left": 61,
        "right": 32,
        "result": 1952
      }
    ],
  },
  {
    id: "multiplication-carry-required",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2,
      "carryMode": "required"
    },
    seed: 808,
    draws: [
      {
        "left": 59,
        "right": 61,
        "result": 3599
      },
      {
        "left": 15,
        "right": 61,
        "result": 915
      },
      {
        "left": 89,
        "right": 79,
        "result": 7031
      }
    ],
  },
  {
    id: "multiplication-carry-forbidden",
    config: {
      "operation": "multiplication",
      "leftDigits": 2,
      "rightDigits": 2,
      "carryMode": "forbidden"
    },
    seed: 909,
    draws: [
      {
        "left": 31,
        "right": 30,
        "result": 930
      },
      {
        "left": 11,
        "right": 62,
        "result": 682
      },
      {
        "left": 43,
        "right": 20,
        "result": 860
      }
    ],
  },
  {
    id: "multiplication-factor-bounds",
    config: {
      "operation": "multiplication",
      "leftDigits": 1,
      "rightDigits": 1,
      "minFactor": 2,
      "maxFactor": 5
    },
    seed: 121,
    draws: [
      {
        "left": 3,
        "right": 3,
        "result": 9
      },
      {
        "left": 5,
        "right": 2,
        "result": 10
      },
      {
        "left": 2,
        "right": 2,
        "result": 4
      }
    ],
  },
];

export const GOLDEN_LONG_DIVISION_FIXED_CASES: readonly GoldenLongDivisionFixedCase[] = [
  {
    id: "division-458-by-3",
    config:     {
      "operation": "division",
      "leftDigits": 3,
      "rightDigits": 1
    },
    pair: [458, 3],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 1,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 3,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 2,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 3,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 5,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 4,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 5,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 5,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 15,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 6,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 7,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 8,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 8,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 2,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "empty",
            "active": true
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 9,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 6,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 10,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 2,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 6
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": null,
        "problemOperation": "division",
        "stepOperation": null,
        "expected": null,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 5
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 5
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 6
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          }
        ],
        "remainderDecoration": {
          "value": 2,
          "placement": "header"
        }
      }
    ],
  },
  {
    id: "division-128-by-4",
    config:     {
      "operation": "division",
      "leftDigits": 3,
      "rightDigits": 1
    },
    pair: [128, 4],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 1,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 2,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 3,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 2,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 4,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 3,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 5,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 12,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 6,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 7,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 8,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 8,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 2,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": true
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 9,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 8,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 10,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": null,
        "problemOperation": "division",
        "stepOperation": null,
        "expected": null,
        "divisorRail": [
          {
            "kind": "value",
            "value": 4
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 2
          },
          {
            "kind": "value",
            "value": 8
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 8
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              }
            ]
          }
        ],
        "remainderDecoration": null
      }
    ],
  },
  {
    id: "division-402-by-3",
    config:     {
      "operation": "division",
      "leftDigits": 3,
      "rightDigits": 1
    },
    pair: [402, 3],
    snapshots: [
      {
        "stepIndex": 0,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 1,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 3,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 2,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 3,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": false
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 4,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 3,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "empty",
            "active": true
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 5,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 9,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 6,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 1,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 7,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 2,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": false
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 8,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 4,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "empty",
            "active": true
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 9,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 12,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 4
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": 10,
        "problemOperation": "division",
        "stepOperation": "division",
        "expected": 0,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 4
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "empty",
                "active": true
              }
            ]
          }
        ],
        "remainderDecoration": null
      },
      {
        "stepIndex": null,
        "problemOperation": "division",
        "stepOperation": null,
        "expected": null,
        "divisorRail": [
          {
            "kind": "value",
            "value": 3
          }
        ],
        "quotientRow": [
          {
            "kind": "value",
            "value": 1
          },
          {
            "kind": "value",
            "value": 3
          },
          {
            "kind": "value",
            "value": 4
          }
        ],
        "dividendRow": [
          {
            "kind": "value",
            "value": 4
          },
          {
            "kind": "value",
            "value": 0
          },
          {
            "kind": "value",
            "value": 2
          }
        ],
        "workRows": [
          {
            "kind": "product",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 3
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 0,
            "cells": [
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 0
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 9
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "skip"
              }
            ]
          },
          {
            "kind": "bring-down",
            "cycle": 1,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "product",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 1
              },
              {
                "kind": "value",
                "value": 2
              }
            ]
          },
          {
            "kind": "difference",
            "cycle": 2,
            "cells": [
              {
                "kind": "skip"
              },
              {
                "kind": "skip"
              },
              {
                "kind": "value",
                "value": 0
              }
            ]
          }
        ],
        "remainderDecoration": null
      }
    ],
  },
];

export const GOLDEN_LONG_DIVISION_SYNCED_CASES: readonly GoldenSeededCase[] = [
  {
    id: "division-remainder-allowed",
    config:     {
      "operation": "division",
      "leftDigits": 2,
      "rightDigits": 1
    },
    seed: 404,
    draws: [
      {
        "left": 45,
        "right": 9,
        "result": 5
      },
      {
        "left": 49,
        "right": 6,
        "result": 8
      },
      {
        "left": 67,
        "right": 7,
        "result": 9
      }
    ],
  },
  {
    id: "division-remainder-required",
    config:     {
      "operation": "division",
      "leftDigits": 2,
      "rightDigits": 1,
      "remainderMode": "required"
    },
    seed: 505,
    draws: [
      {
        "left": 63,
        "right": 4,
        "result": 15
      },
      {
        "left": 95,
        "right": 2,
        "result": 47
      },
      {
        "left": 11,
        "right": 3,
        "result": 3
      }
    ],
  },
  {
    id: "division-remainder-forbidden",
    config:     {
      "operation": "division",
      "leftDigits": 2,
      "rightDigits": 1,
      "remainderMode": "forbidden"
    },
    seed: 606,
    draws: [
      {
        "left": 77,
        "right": 1,
        "result": 77
      },
      {
        "left": 77,
        "right": 7,
        "result": 11
      },
      {
        "left": 63,
        "right": 7,
        "result": 9
      }
    ],
  },
];
