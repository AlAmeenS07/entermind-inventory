/**
 * Text link
 *
 * An in-app link: ink text with a thick orange underline (orange text on paper would fail contrast).
 */

import type { ComponentProps } from 'react';
import { Link } from 'react-router';

const LINK_CLASSES =
  'font-semibold underline decoration-signal decoration-2 underline-offset-4 transition-colors duration-150 hover:decoration-ink';

export function TextLink({
  className = '',
  ...props
}: ComponentProps<typeof Link>): React.JSX.Element {
  return <Link className={`${LINK_CLASSES} ${className}`} {...props} />;
}
