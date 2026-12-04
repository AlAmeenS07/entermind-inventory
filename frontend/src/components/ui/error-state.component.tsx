/**
 * Error state
 *
 * ui.md: a danger-coloured message and a "Try again" button.
 */

import { Button } from './button.component';

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
};

export function ErrorState({ message, onRetry, isRetrying }: ErrorStateProps): React.JSX.Element {
  return (
    <div
      role="alert"
      className="border-danger bg-surface flex flex-col items-start gap-4 border-l-4 p-5"
    >
      <p className="text-danger font-semibold">{message}</p>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Trying again…' : 'Try again'}
      </Button>
    </div>
  );
}
