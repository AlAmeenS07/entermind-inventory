import { type MouseEvent, useEffect, useId, useRef } from 'react';

import { Button } from './button.component';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  // Shown on the confirm button while the action runs, e.g. "Signing out…".
  pendingLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// Built on the native <dialog>: showModal() traps focus, blocks the page behind it and closes on Esc.
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  pendingLabel,
  isPending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  // A click on the dimmed backdrop lands on the <dialog> itself, not on its content.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === event.currentTarget && !isPending) {
      onCancel();
    }
  };

  return (
    // Keyboard users close it with Esc (native onClose); the backdrop click is a mouse extra.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc is handled natively by <dialog>.
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onCancel}
      onClick={handleBackdropClick}
      className="border-ink bg-surface text-ink shadow-dialog backdrop:bg-ink/60 mx-4 my-auto max-w-sm border-2 sm:mx-auto"
    >
      <div className="hazard-tape border-ink h-2 border-b-2" aria-hidden="true" />
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <h2 id={titleId} className="text-section font-black tracking-tight uppercase">
          {title}
        </h2>
        <p className="text-ink-muted">{message}</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isPending}>
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
