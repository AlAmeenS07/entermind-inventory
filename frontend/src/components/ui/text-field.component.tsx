import { type ComponentProps, useId } from 'react';

type TextFieldProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
};

// Label + input + error in one piece, linked for screen readers (ui.md accessibility).
export function TextField({ label, error, id, ...inputProps }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-meta font-semibold">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="rounded-control border-line bg-surface aria-invalid:border-danger min-h-11 border px-3"
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-danger text-meta">
          {error}
        </p>
      )}
    </div>
  );
}
