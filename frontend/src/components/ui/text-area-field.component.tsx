/**
 * Text area field
 *
 * The multi-line version of TextField: the same label, border and error message.
 */

import { type ComponentProps, useId } from 'react';

import { FIELD_CONTROL_CLASSES, FIELD_ERROR_CLASSES, FIELD_LABEL_CLASSES } from './field.styles';

type TextAreaFieldProps = ComponentProps<'textarea'> & {
  label: string;
  error?: string;
};

export function TextAreaField({
  label,
  error,
  id,
  rows = 3,
  ...textAreaProps
}: TextAreaFieldProps): React.JSX.Element {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className={FIELD_LABEL_CLASSES}>
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${FIELD_CONTROL_CLASSES} resize-y py-2`}
        {...textAreaProps}
      />
      {error && (
        <p id={errorId} className={FIELD_ERROR_CLASSES}>
          {error}
        </p>
      )}
    </div>
  );
}
