/**
 * Switch
 *
 * An on/off toggle. The visible text says the state in words, so colour is never the only signal.
 * label says what it controls, for screen readers (for example "Keyboard active").
 */

type SwitchProps = {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export function Switch({
  checked,
  label,
  onChange,
  disabled = false,
}: SwitchProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group inline-flex min-h-11 items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span
        className={`border-ink relative block h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-150 ${
          checked ? 'bg-sage' : 'bg-surface'
        }`}
      >
        <span
          className={`bg-ink absolute top-0.5 left-0 size-4 rounded-full transition-transform duration-150 motion-reduce:transition-none ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span className="text-tag font-mono font-semibold tracking-widest uppercase">
        {checked ? 'Active' : 'Inactive'}
      </span>
    </button>
  );
}
