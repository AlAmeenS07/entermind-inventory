/**
 * Text field
 *
 * Label, input and error in one piece, linked for screen readers (ui.md accessibility).
 * The label reads like a field name printed on a shipping tag.
 */

import { type ComponentProps, useId } from 'react';

import { FIELD_CONTROL_CLASSES, FIELD_ERROR_CLASSES, FIELD_LABEL_CLASSES } from './field.styles';

type TextFieldProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, id, ...inputProps }: TextFieldProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className={FIELD_LABEL_CLASSES}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${FIELD_CONTROL_CLASSES} min-h-12`}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className={FIELD_ERROR_CLASSES}>
          {error}
        </p>
      )}
    </div>
  );
}
