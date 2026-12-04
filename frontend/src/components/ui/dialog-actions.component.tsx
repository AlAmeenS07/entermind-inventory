/**
 * Dialog actions
 *
 * The button row at the bottom of a dialog: stacked on phones (main action on top), in a row
 * on wider screens.
 */

import type { ReactNode } from 'react';

type DialogActionsProps = {
  children: ReactNode;
};

export function DialogActions({ children }: DialogActionsProps): React.JSX.Element {
  return <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{children}</div>;
}
