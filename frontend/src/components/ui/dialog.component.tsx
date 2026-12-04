/**
 * Dialog
 *
 * Built on the native <dialog>: showModal() traps focus, blocks the page behind it and closes on Esc.
 * - A click on the dimmed backdrop (which lands on the <dialog> itself) closes it; keyboard users
 *   use Esc instead, so the backdrop click is only a mouse extra.
 * - While busy (an action runs), Esc and backdrop clicks are ignored, so it cannot be cut short.
 */

import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from 'react';

type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
};

export function Dialog({
  open,
  title,
  onClose,
  busy = false,
  children,
}: DialogProps): React.JSX.Element {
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

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === event.currentTarget && !busy) {
      onClose();
    }
  };

  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>): void => {
    event.preventDefault();
    if (!busy) {
      onClose();
    }
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc is handled natively by <dialog>.
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="border-ink bg-surface text-ink shadow-dialog backdrop:bg-ink/60 mx-4 my-auto max-w-md border-2 sm:mx-auto sm:w-full"
    >
      <div className="hazard-tape border-ink h-2 border-b-2" aria-hidden="true" />
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <h2 id={titleId} className="text-section font-black tracking-tight uppercase">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
