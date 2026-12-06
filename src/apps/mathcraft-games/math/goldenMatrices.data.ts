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

import type { ColumnWorkSnapshot, ProblemConfig } from './common';

/**
 * Golden literals freeze the pre-tag CONTENT contract: Phase 0 captured
 * snapshots before the layout routing tag existed. Acquisition strips the tag
 * (see goldenMatrices.test.ts) so asserted values stay byte-identical across
 * phases; tag presence is asserted separately there.
 */
export type GoldenSnapshotBody = Omit<ColumnWorkSnapshot, 'layout'>;

export interface GoldenFixedCase {
  id: string;
  config: ProblemConfig;
  pair: readonly [number, number];
  snapshots: readonly GoldenSnapshotBody[];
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
