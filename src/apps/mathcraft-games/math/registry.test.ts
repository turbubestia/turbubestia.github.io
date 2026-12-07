import { describe, expect, it } from 'vitest';
import type { LayoutKind, OperationType } from './common';
import { SUPPORTED_OPERATIONS, createSeededRandom } from './common';
import { OPERATION_ENGINES, REGISTERED_OPERATIONS } from './registry';

describe('operation engine registry', () => {
  it('matches the SUPPORTED_OPERATIONS parity anchor exactly (runtime half of MOR-01 acceptance)', () => {
    // Compile-time parity is enforced by the Record<OperationType, OperationEngine>
    // typing of OPERATION_ENGINES; this asserts the runtime key set agrees.
    expect([...REGISTERED_OPERATIONS].sort()).toEqual([...SUPPORTED_OPERATIONS].sort());
    expect(Object.keys(OPERATION_ENGINES).sort()).toEqual([...SUPPORTED_OPERATIONS].sort());
  });

  it('keys every engine by its own operation identity', () => {
    for (const operation of SUPPORTED_OPERATIONS) {
      expect(OPERATION_ENGINES[operation].operation).toBe(operation);
    }
  });

  it('exposes presentation metadata for view routing (label, symbol, layout kind)', () => {
    expect(OPERATION_ENGINES.addition.label).toBe('Addition');
    expect(OPERATION_ENGINES.subtraction.label).toBe('Subtraction');
    expect(OPERATION_ENGINES.multiplication.label).toBe('Multiplication');
    expect(OPERATION_ENGINES.division.label).toBe('Division');
    expect(OPERATION_ENGINES.addition.operatorSymbol).toBe('+');
    expect(OPERATION_ENGINES.subtraction.operatorSymbol).toBe('−');
    expect(OPERATION_ENGINES.multiplication.operatorSymbol).toBe('×');
    expect(OPERATION_ENGINES.division.operatorSymbol).toBe(':');
    // Per-operation layout-kind expectations: the column family claims +/−/×;
    // division routes through the longDiv family.
    const EXPECTED_LAYOUT_KINDS: Record<OperationType, LayoutKind> = {
      addition: 'column',
      subtraction: 'column',
      multiplication: 'column',
      division: 'longDiv',
    };
    for (const operation of SUPPORTED_OPERATIONS) {
      expect(OPERATION_ENGINES[operation].layoutKind).toBe(EXPECTED_LAYOUT_KINDS[operation]);
    }
  });

  it('provides default configs that pass their own validation and generate', () => {
    for (const operation of SUPPORTED_OPERATIONS) {
      const engine = OPERATION_ENGINES[operation];
      const config = engine.defaultConfig();
      expect(engine.validateConfig(config)).toBeNull();
      const generated = engine.generate(config, { random: createSeededRandom(9) });
      expect(generated.ok).toBe(true);
      if (generated.ok) {
        expect(generated.problem.model.steps.length).toBeGreaterThan(0);
      }
    }
  });

  it('rejects mismatched configs through validate-before-generate without silent defaults', () => {
    // An addition engine asked about a subtraction config reports the mismatch
    // rather than guessing.
    expect(
      OPERATION_ENGINES.addition.validateConfig({ operation: 'subtraction', leftDigits: 1, rightDigits: 1 }),
    ).toBe('Unsupported operation.');
    const generated = OPERATION_ENGINES.addition.generate({ operation: 'subtraction', leftDigits: 1, rightDigits: 1 });
    expect(generated).toMatchObject({ ok: false, reason: 'Unsupported operation.' });
  });
});