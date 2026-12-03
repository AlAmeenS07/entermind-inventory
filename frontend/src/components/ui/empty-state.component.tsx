import type { ReactNode } from 'react';

type EmptyStateProps = {
  message: string;
  // One optional next step, e.g. an "Add product" button.
  action?: ReactNode;
};

// ui.md: one sentence + one action.
export function EmptyState({ message, action }: EmptyStateProps): React.JSX.Element {
  return (
    <div className="border-ink flex flex-col items-start gap-4 border-2 border-dashed p-6">
      <p className="text-ink-muted">{message}</p>
      {action}
    </div>
  );
}
