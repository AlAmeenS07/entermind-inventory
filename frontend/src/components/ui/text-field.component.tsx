import { type ComponentProps, useId } from 'react';

type TextFieldProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
};

// Label + input + error in one piece, linked for screen readers (ui.md accessibility).
// The label reads like a field name printed on a shipping tag.
export function TextField({ label, error, id, ...inputProps }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-tag font-mono font-semibold tracking-widest uppercase"
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={
          'rounded-control border-ink bg-surface min-h-12 border-2 px-3 transition duration-150' +
          'focus:shadow-hard-sm aria-invalid:border-danger focus:outline-none'
        }
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-danger text-meta font-semibold">
          {error}
        </p>
      )}
    </div>
  );
}
