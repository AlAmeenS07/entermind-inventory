/**
 * Button
 *
 * A printed-sticker press: it lifts a little on hover and sinks into its shadow when clicked.
 * Variants (ui.md): primary is signal orange with ink text (white on orange fails contrast);
 * secondary is white.
 */

import type { ComponentProps } from 'react';

type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
};

const BASE_CLASSES =
  'min-h-11 whitespace-nowrap rounded-control border-2 border-ink px-5 font-black tracking-wide uppercase text-meta ' +
  'shadow-hard-sm transition duration-150 motion-reduce:transition-none ' +
  'enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5 enabled:hover:shadow-hard ' +
  'enabled:active:translate-x-0.75 enabled:active:translate-y-0.75 enabled:active:shadow-none ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-signal text-ink',
  secondary: 'bg-surface text-ink',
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
