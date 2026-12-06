import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import type { SubmitOutcome } from '../session/session';

// Owns the entry
// string and the fixed 2-second wrong-answer feedback interval; digit-append,
// delete, and submit are fed by both the physical keyboard (via the handle) and
// the on-screen keypad. Performs no validation; outcomes come from submitAnswer.

/** Imperative entry operations used by the physical-keyboard listener. */
export interface AnswerEntryHandle {
  appendDigit: (digit: string) => void;
  deleteDigit: () => void;
  submit: () => void;
  activateEnter: () => void;
}

interface AnswerEntryProps {
  /** External disable: paused, no active problem, etc. */
  disabled?: boolean;
  /** Switches Enter from answer submission to advancing after combat presentation. */
  nextEnabled?: boolean;
  onSubmit: (answer: string) => SubmitOutcome;
  onNext: () => void;
  /** Reports whether entry currently accepts input (false during wrong-answer feedback). */
  onAcceptingChange?: (accepting: boolean) => void;
}

const WRONG_FEEDBACK_MS = 1000;
// Fixed, problem-independent entry cap (MOR-07): never derived from the
// expected value or operation type. Both input paths (on-screen keypad and
// physical keyboard via the imperative handle) route through appendDigit's
// guard, so one constant covers both.
const MAX_ENTRY_LENGTH = 9;
const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const AnswerEntry = forwardRef<AnswerEntryHandle, AnswerEntryProps>(function AnswerEntry(
  { disabled = false, nextEnabled = false, onSubmit, onNext, onAcceptingChange },
  ref,
) {
  const [value, setValue] = useState('');

  // Non-null during the wrong-answer feedback interval; holds the entered value
  // so it stays visible (in red) for the full interval before being discarded.
  const [wrongValue, setWrongValue] = useState<string | null>(null);
  const accepting = !disabled && wrongValue === null;

  // The feedback timer always runs to completion and is cleaned up on unmount.
  useEffect(() => {
    if (wrongValue === null) { return; }
    const id = window.setTimeout(() => setWrongValue(null), WRONG_FEEDBACK_MS);
    return () => window.clearTimeout(id);
  }, [wrongValue]);

  useEffect(() => {
    onAcceptingChange?.(accepting);
  }, [accepting, onAcceptingChange]);

  // --------------------------------------------------------------------------
  // This are the methods that allows the controller to call the entry to append 
  // digits, delete digits, submit the answer or activate enter.

  const appendDigit = useCallback((digit: string) => {
    if (!accepting || nextEnabled) { return; }
    setValue((v) => (v.length >= MAX_ENTRY_LENGTH ? v : v + digit));
  },[accepting, nextEnabled], );

  const deleteDigit = useCallback(() => {
    if (!accepting || nextEnabled) { return; }
    setValue((v) => v.slice(0, -1));
  }, [accepting, nextEnabled]);

  const submit = useCallback(() => {
    if (!accepting || value === '') { return; }
    const outcome = onSubmit(value);
    if (outcome.status === 'wrong') {
      // Keep the entered value visible in red for the full feedback interval.
      setValue('');
      setWrongValue(value);
    } else {
      setValue('');
    }
  }, [accepting, value, onSubmit]);

  const activateEnter = useCallback(() => {
    if (!accepting) { return; }
    if (nextEnabled) {
      onNext();
      return;
    }
    submit();
  }, [accepting, nextEnabled, onNext, submit]);

  useImperativeHandle(ref, () => ({ appendDigit, deleteDigit, submit, activateEnter }), [appendDigit, deleteDigit, submit, activateEnter]);

  // --------------------------------------------------------------------------
  // Here we create the interface for the user to enter the answer, 
  // either by clicking on the keypad or by using the physical keyboard.

  const display = wrongValue ?? value;

  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <div
        aria-live="polite"
        className={`flex min-w-0 w-full items-center justify-center rounded border-2 font-rpg text-3xl ${
          wrongValue !== null ? 'border-red-500 bg-rpg-slot text-red-400' : 'border-rpg-border-light bg-rpg-slot text-rpg-text'
        }`}
      >
        {display === '' ? <span className="animate-pulse text-rpg-border-light">_</span> : display}
      </div>

      <div role="group" aria-label="Answer keypad" className="grid w-full grid-cols-3 gap-1.5">
        {KEYPAD_DIGITS.map((digit) => (
          <KeypadButton key={digit}
            onClick={() => appendDigit(digit)}
            disabled={!accepting || nextEnabled}>
            {digit}
          </KeypadButton>
        ))}
        <KeypadButton
          onClick={deleteDigit}
          disabled={!accepting || nextEnabled}
          title="Backspace">
          ⌫
        </KeypadButton>
        <KeypadButton onClick={() => appendDigit('0')} disabled={!accepting || nextEnabled}>
          0
        </KeypadButton>
      </div>

      <button
        type="button"
        onClick={activateEnter}
        disabled={!accepting || (!nextEnabled && value === '')}
        className="rpg-key-enter w-full py-3 font-pixel text-xs tracking-wider disabled:cursor-not-allowed disabled:opacity-40"
      >
        {nextEnabled ? 'NEXT' : 'ENTER'}
      </button>
    </div>
  );
});

function KeypadButton({ children, onClick, disabled, title }: {
  children: string; onClick: () => void; disabled?: boolean; title?: string; })
{
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="rpg-key aspect-square flex items-center justify-center font-pixel text-sm hover:bg-rpg-border hover:border-rpg-border-light disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
