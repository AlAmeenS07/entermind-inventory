/**
 * Quantity stepper
 *
 * "− 2 +": changes a quantity one step at a time, never below `min` or above `max`.
 * label names the group for screen readers, for example "Quantity of Keyboard".
 */

type QuantityStepperProps = {
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
};

const STEP_CLASSES =
  'h-10 w-10 text-section font-black transition-colors duration-150 motion-reduce:transition-none ' +
  'enabled:hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40';

export function QuantityStepper({
  value,
  min,
  max,
  label,
  onChange,
}: QuantityStepperProps): React.JSX.Element {
  return (
    <fieldset className="border-ink bg-surface rounded-control inline-flex border-2">
      <legend className="sr-only">{label}</legend>
      <button
        type="button"
        aria-label="Decrease"
        className={STEP_CLASSES}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output
        aria-live="polite"
        className="border-ink flex min-w-12 items-center justify-center border-x-2 px-2 font-mono font-black"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="Increase"
        className={STEP_CLASSES}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </fieldset>
  );
}
