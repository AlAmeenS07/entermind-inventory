import type { ComponentProps } from 'react';

type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
};

const BASE_CLASSES =
  'min-h-11 rounded-control px-4 font-semibold transition-opacity duration-150 disabled:opacity-60';

// ui.md: primary = sage background + white text; secondary = ink border.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-sage text-surface',
  secondary: 'border border-ink text-ink',
};

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
