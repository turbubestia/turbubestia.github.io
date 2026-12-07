// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { SessionSetup } from '../session/session';
import { SetupView } from './SetupView';

/** The enable checkbox inside the fieldset whose legend has `legendText`. */
function typeCheckbox(legendText: string): HTMLInputElement {
  const fieldset = typeCard(legendText);
  const checkbox = fieldset?.querySelector('input[aria-label^="Include "]');
  if (checkbox === null) {
    throw new Error(`no enable checkbox found for "${legendText}"`);
  }
  return checkbox as HTMLInputElement;
}

function typeCard(headingText: string): HTMLElement {
  const fieldset = screen.getByRole('heading', { name: headingText }).closest('fieldset');
  if (fieldset === null) {
    throw new Error(`no settings card found for "${headingText}"`);
  }
  return fieldset;
}

describe('SetupView (MGP6-01)', () => {
  afterEach(() => {
    cleanup();
  });

  it('offers the supported session durations with a default selection', () => {
    render(<SetupView onStart={() => undefined} />);
    expect(screen.getByRole('radio', { name: '2 min' })).not.toBeNull();
    expect(screen.getByRole('radio', { name: '5 min' })).not.toBeNull();
    expect(screen.getByRole('radio', { name: '10 min' })).not.toBeNull();
    // 5 minutes is the default.
    expect((screen.getByRole('radio', { name: '5 min' }) as HTMLInputElement).checked).toBe(true);
  });

  it('offers one grade preset per supported grade level', () => {
    render(<SetupView onStart={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Grade 2' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Grade 3' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Grade 4' })).not.toBeNull();
  });

  it('offers one include switch per operation and optional-limit switches', () => {
    const { container } = render(<SetupView onStart={() => undefined} />);
    // 4 include switches (addition, subtraction, multiplication, division) +
    // the optional-limit switches of the three legacy operations (division has
    // none: dividend digits, locked divisor digits, remainder mode).
    expect(container.querySelectorAll('input[role="switch"]')).toHaveLength(8);
  });

  it('shows a settings card for each operation by default', () => {
    render(<SetupView onStart={() => undefined} />);
    expect(screen.getAllByRole('group', { name: 'Top Digits' })).toHaveLength(3);
    expect(screen.getAllByRole('group', { name: 'Bottom Digits' })).toHaveLength(3);
    expect(screen.getByText('Max Difference')).not.toBeNull();
    // The division card uses dividend/divisor labels — never "Top/Bottom".
    expect(screen.getAllByRole('group', { name: 'Dividend Digits' })).toHaveLength(1);
    expect(screen.getAllByRole('group', { name: 'Divisor Digits' })).toHaveLength(1);
  });

  it('allows configuring a problem type while it is excluded', () => {
    const onStart = vi.fn();
    render(<SetupView onStart={onStart} />);
    const subtraction = within(typeCard('Subtraction'));
    fireEvent.click(subtraction.getByRole('button', { name: 'Top Digits 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start session' }));
    expect(onStart.mock.calls[0][0].enabledConfigs).toEqual([
      { operation: 'addition', leftDigits: 1, rightDigits: 1 },
    ]);

    fireEvent.click(typeCheckbox('Subtraction'));
    fireEvent.click(screen.getByRole('button', { name: 'Start session' }));
    expect(onStart.mock.calls[1][0].enabledConfigs).toEqual([
      { operation: 'addition', leftDigits: 1, rightDigits: 1 },
      { operation: 'subtraction', leftDigits: 2, rightDigits: 1 },
    ]);
  });

  it('keeps a type\'s settings visible when its include switch is unchecked', () => {
    render(<SetupView onStart={() => undefined} />);
    fireEvent.click(typeCheckbox('Addition'));
    expect(screen.getAllByRole('group', { name: 'Top Digits' })).toHaveLength(3);
  });

  it('applies a grade preset, enabling its problem types and seeding their settings', () => {
    render(<SetupView onStart={() => undefined} />);
    // Grade 2 enables addition and subtraction.
    fireEvent.click(screen.getByRole('button', { name: 'Grade 2' }));
    expect(typeCheckbox('Addition').checked).toBe(true);
    expect(typeCheckbox('Subtraction').checked).toBe(true);
    expect(screen.getByText('Max Difference')).not.toBeNull();
  });

  it('disables Start when no problem type is enabled', () => {
    render(<SetupView onStart={() => undefined} />);
    const start = screen.getByRole('button', { name: 'Start session' }) as HTMLButtonElement;
    expect(start.disabled).toBe(false);
    // Uncheck the only type that is enabled by default.
    fireEvent.click(typeCheckbox('Addition'));
    expect(start.disabled).toBe(true);
  });

  it('keeps Start enabled for every grade preset (feasible configs)', () => {
    render(<SetupView onStart={() => undefined} />);
    const start = screen.getByRole('button', { name: 'Start session' }) as HTMLButtonElement;
    for (const level of ['Grade 2', 'Grade 3', 'Grade 4']) {
      fireEvent.click(screen.getByRole('button', { name: level }));
      expect(start.disabled).toBe(false);
      expect(screen.queryByRole('alert')).toBeNull();
    }
  });

  it('shows no feasibility explanation while the enabled set is feasible (MO-11)', () => {
    // Every real config contributes at least 81 distinct problems under the
    // closed-form formula, so any non-empty enabled set stays startable and
    // shows no alert. The infeasible branch is covered by the feasibility
    // module's own unit tests.
    render(<SetupView onStart={() => undefined} />);
    fireEvent.click(typeCheckbox('Subtraction'));
    expect(screen.queryByRole('alert')).toBeNull();
    const start = screen.getByRole('button', { name: 'Start session' }) as HTMLButtonElement;
    expect(start.disabled).toBe(false);
  });

  it('reports the finalized setup and start action when Start is clicked', () => {
    const onStart = vi.fn();
    render(<SetupView onStart={onStart} />);
    // Select the 10-minute duration.
    fireEvent.click(screen.getByRole('radio', { name: '10 min' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start session' }));
    expect(onStart).toHaveBeenCalledTimes(1);
    const setup = onStart.mock.calls[0][0] as SessionSetup;
    expect(setup.durationMinutes).toBe(10);
    // Only addition is enabled by default.
    expect(setup.enabledConfigs).toEqual([{ operation: 'addition', leftDigits: 1, rightDigits: 1 }]);
  });

  it('does not call Start when no problem type is enabled', () => {
    const onStart = vi.fn();
    render(<SetupView onStart={onStart} />);
    fireEvent.click(typeCheckbox('Addition'));
    const start = screen.getByRole('button', { name: 'Start session' }) as HTMLButtonElement;
    expect(start.disabled).toBe(true);
    // A disabled button does not fire its handler.
    fireEvent.click(start);
    expect(onStart).not.toHaveBeenCalled();
  });
});

describe('SetupView — division card (LD-11)', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the card with the dividend field, the locked divisor control, and the remainder mode field', () => {
    render(<SetupView onStart={() => undefined} />);
    const division = within(typeCard('Division'));
    // Dividend digit field (1–4); labels never say "Top/Bottom Digits".
    expect(division.getByRole('group', { name: 'Dividend Digits' })).not.toBeNull();
    // Divisor control shown but locked to 1 (D14/D9): disabled with 1 selected.
    const divisorGroup = division.getByRole('group', { name: 'Divisor Digits' });
    const divisorOne = within(divisorGroup).getByRole('button', { name: 'Divisor Digits 1' }) as HTMLButtonElement;
    expect(divisorOne.disabled).toBe(true);
    expect(divisorOne.getAttribute('aria-pressed')).toBe('true');
    for (const count of [2, 3, 4]) {
      const button = within(divisorGroup).getByRole('button', { name: `Divisor Digits ${count}` }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    }
    // Remainder mode: exact-only / allowed / required (D10).
    const remainderGroup = division.getByRole('group', { name: 'Remainder' });
    expect(within(remainderGroup).getByRole('button', { name: 'Exact Only' })).not.toBeNull();
    expect(within(remainderGroup).getByRole('button', { name: 'Allowed' })).not.toBeNull();
    expect(within(remainderGroup).getByRole('button', { name: 'Required' })).not.toBeNull();
  });

  it('disables the division card by default on a fresh setup', () => {
    render(<SetupView onStart={() => undefined} />);
    expect(typeCheckbox('Division').checked).toBe(false);
  });

  it('enables Start when division alone is enabled and reports its config', () => {
    const onStart = vi.fn();
    render(<SetupView onStart={onStart} />);
    // Uncheck addition (the only default-enabled type), then enable division.
    fireEvent.click(typeCheckbox('Addition'));
    fireEvent.click(typeCheckbox('Division'));
    const start = screen.getByRole('button', { name: 'Start session' }) as HTMLButtonElement;
    // The 2×1 division draft is feasible alone (90 dividends × 9 divisors).
    expect(start.disabled).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(start);
    // remainderMode is omitted from the draft (normalizes downstream).
    expect(onStart.mock.calls[0][0].enabledConfigs).toEqual([
      { operation: 'division', leftDigits: 2, rightDigits: 1 },
    ]);
  });

  it('keeps preset application unchanged: a preset replaces the drafts, division included', () => {
    render(<SetupView onStart={() => undefined} />);
    fireEvent.click(typeCheckbox('Division'));
    fireEvent.click(screen.getByRole('button', { name: 'Grade 2' }));
    // Grade 2 replaces the draft list with addition + subtraction only.
    expect(screen.queryByRole('heading', { name: 'Division' })).toBeNull();
    expect(typeCheckbox('Addition').checked).toBe(true);
    expect(typeCheckbox('Subtraction').checked).toBe(true);
  });
});
