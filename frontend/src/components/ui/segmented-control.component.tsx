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

// A row of joined toggle buttons where exactly one is selected (e.g. All / Active / Inactive).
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
      <div className="border-ink rounded-control flex border-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`text-meta border-ink min-h-11 flex-1 border-r-2 px-3 font-black tracking-wide uppercase transition-colors duration-150 last:border-r-0 ${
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
