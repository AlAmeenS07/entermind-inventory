/**
 * Segmented control
 *
 * A row of joined toggle buttons where exactly one is selected (for example All / Active / Inactive).
 * - The 2px gaps show the ink background as dividers.
 * - When the options do not fit one row (for example five on a phone), they wrap and grow to fill
 *   each row, so no label is cut off.
 * - Below 640px the text and padding are smaller, so four options still fit one row at 360px.
 */

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>): React.JSX.Element {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-tag mb-1.5 font-mono font-semibold tracking-widest uppercase">
        {label}
      </legend>
      <div className="border-ink bg-ink rounded-control flex flex-wrap gap-0.5 overflow-hidden border-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`text-tag sm:text-meta min-h-11 shrink-0 grow px-1.5 font-black whitespace-nowrap uppercase transition-colors duration-150 sm:px-3 sm:tracking-wide ${
                selected ? 'bg-ink text-paper' : 'bg-surface text-ink hover:bg-paper'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
