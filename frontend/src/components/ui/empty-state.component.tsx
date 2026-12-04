/**
 * Empty state
 *
 * ui.md: one sentence and one optional next step (for example an "Add product" button).
 */

import type { ReactNode } from 'react';

type EmptyStateProps = {
  message: string;
  action?: ReactNode;
};

export function EmptyState({ message, action }: EmptyStateProps): React.JSX.Element {
  return (
    <div className="border-ink flex flex-col items-start gap-4 border-2 border-dashed p-6">
      <p className="text-ink-muted">{message}</p>
      {action}
    </div>
  );
}
