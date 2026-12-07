import { describe, expect, it } from 'vitest';
import type { ColumnWorkSnapshot, ProblemConfig } from './common';
import { projectSnapshot } from './columnProjection';
import { OPERATION_ENGINES } from './registry';
import {
  GRADE_PRESETS,
  generateProblem,
  getGradePreset,
  validateProblemConfig,
  verifyProblem,
  createSeededRandom,
} from './index';

describe('math barrel (grade presets + verification)', () => {
  it('matches grade 2 defaults', () => {
    const preset = getGradePreset(2);
    expect(preset.name).toBe('Grade 2');
    expect(preset.enabled).toEqual([
      { operation: 'addition', leftDigits: 1, rightDigits: 1, maxResult: 20 },
      { operation: 'subtraction', leftDigits: 1, rightDigits: 1, maxDifference: 20 },
    ]);
  });

  it('matches grade 3 and 4 defaults', () => {
    const grade3 = getGradePreset(3);
    const grade4 = getGradePreset(4);

    expect(grade3.enabled).toHaveLength(3);
    expect(grade4.enabled).toHaveLength(4);
    expect(grade3.enabled[0]).toMatchObject({ operation: 'multiplication', minFactor: 1, maxFactor: 5 });
    expect(grade4.enabled[0]).toMatchObject({ operation: 'multiplication', minFactor: 1, maxFactor: 12 });
    expect(grade3.enabled[1]).toMatchObject({ operation: 'addition', leftDigits: 3, rightDigits: 3 });
    expect(grade4.enabled[3]).toMatchObject({ operation: 'multiplication', leftDigits: 2, rightDigits: 1 });
  });

  it('keeps grade presets available through the exported record', () => {
    expect(GRADE_PRESETS[2].name).toBe('Grade 2');
    expect(GRADE_PRESETS[3].name).toBe('Grade 3');
    expect(GRADE_PRESETS[4].name).toBe('Grade 4');
  });

  it('rejects invalid configs before generation', () => {
    expect(validateProblemConfig({ operation: 'addition', leftDigits: 0, rightDigits: 2 })).toMatchObject({ ok: false });
    expect(validateProblemConfig({ operation: 'multiplication', leftDigits: 1, rightDigits: 1, minFactor: 3, maxFactor: 2 })).toMatchObject({ ok: false });
    expect(validateProblemConfig({ operation: 'subtraction', leftDigits: 0, rightDigits: 2 })).toMatchObject({ ok: false });
  });

  it('generates valid arithmetic for all supported operation families', () => {
    const scenarios: ProblemConfig[] = [
      { operation: 'addition', leftDigits: 1, rightDigits: 1, maxResult: 20 },
      { operation: 'subtraction', leftDigits: 1, rightDigits: 1, maxDifference: 20 },
      { operation: 'multiplication', leftDigits: 1, rightDigits: 1, minFactor: 1, maxFactor: 9 },
      { operation: 'addition', leftDigits: 3, rightDigits: 3, carryMode: 'allowed' },
      { operation: 'subtraction', leftDigits: 3, rightDigits: 3, borrowMode: 'allowed' },
      { operation: 'multiplication', leftDigits: 2, rightDigits: 1, carryMode: 'allowed' },
    ];

    scenarios.forEach((config, index) => {
      const generated = generateProblem(config, { random: createSeededRandom(47 + index) });
      expect(generated.ok).toBe(true);
      if (generated.ok) {
        expect(verifyProblem(generated.problem)).toBe(true);
      }
    });
  });

  it('verifies the projected snapshot sequence for a known addition problem', () => {
    const generated = generateProblem({ operation: 'addition', leftDigits: 2, rightDigits: 2 }, { random: createSeededRandom(99) });
    expect(generated.ok).toBe(true);
    if (!generated.ok) return;
    const problem = generated.problem;
    // Column-family case: narrow the render-snapshot union to the column member.
    const snapshots = Array.from({ length: problem.model.steps.length + 1 }, (_, cursor) =>
      projectSnapshot(problem, cursor) as ColumnWorkSnapshot);
    expect(snapshots.map((snapshot) => snapshot.expected)).toEqual([...snapshots.slice(0, -1).map(() => expect.any(Number)), null]);
    expect(snapshots.at(-1)?.stepIndex).toBeNull();
    expect(snapshots.at(-1)?.problemMatrix.at(-1)?.map((cell) => (cell.kind === 'value' ? cell.value : null)).join('')).toBe(String(problem.result));
    expect(verifyProblem(problem)).toBe(true);
  });

  it('rejects a broken arithmetic formula even when geometry is well-formed', () => {
    const generated = generateProblem(
      { operation: 'addition', leftDigits: 1, rightDigits: 1, maxResult: 20 },
      { random: createSeededRandom(5) },
    );
    expect(generated.ok).toBe(true);
    if (!generated.ok) return;
    // Formula corrupted only: result no longer equals left + right.
    const broken = { ...generated.problem, result: generated.problem.result + 1 };
    expect(verifyProblem(broken)).toBe(false);
  });

  it('rejects broken projection geometry even when the arithmetic formula holds', () => {
    const problem = OPERATION_ENGINES.addition.createProblem(5, 3);
    expect(problem.result).toBe(8); // engine formula stays intact
    // Geometry corrupted only: the step model no longer supports the answer row.
    const corrupted = { ...problem, model: { steps: [], terminalCarries: [] } };
    expect(verifyProblem(corrupted)).toBe(false);
  });

  it('rejects a broken division formula even when geometry is well-formed', () => {
    const problem = OPERATION_ENGINES.division.createProblem(458, 3);
    expect(problem.result).toBe(152); // engine formula stays intact until corrupted
    // Formula corrupted only: the result no longer equals floor(dividend / divisor).
    const broken = { ...problem, result: problem.result + 1 };
    expect(verifyProblem(broken)).toBe(false);
  });

  it('rejects broken division projection geometry even when the arithmetic formula holds', () => {
    const problem = OPERATION_ENGINES.division.createProblem(458, 3);
    expect(problem.result).toBe(152); // engine formula stays intact
    // Geometry corrupted only: two cycle-1 steps swap order, so the projected
    // quotient text no longer matches the result. (The step model is uniform
    // MSB-first and the converter projects it positionally, so the corruption
    // keeps every slot present — the family validator, not the engine, rejects.)
    const steps = [...problem.model.steps];
    [steps[4], steps[5]] = [steps[5], steps[4]];
    const corrupted = { ...problem, model: { ...problem.model, steps } };
    expect(verifyProblem(corrupted)).toBe(false);
  });
});
