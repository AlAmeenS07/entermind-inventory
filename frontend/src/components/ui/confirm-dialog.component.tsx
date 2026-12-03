import { Button } from './button.component';
import { Dialog } from './dialog.component';
import { DialogActions } from './dialog-actions.component';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  // The button that closes without acting. Rename it when "Cancel" would be confusing,
  // e.g. "Keep it" next to "Cancel reservation".
  cancelLabel?: string;
  // Shown on the confirm button while the action runs, e.g. "Signing out…".
  pendingLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// "Are you sure?" for actions that are hard to undo. Cancel comes first, so it has the focus.
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  pendingLabel,
  isPending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} title={title} onClose={onCancel} busy={isPending}>
      <p className="text-ink-muted">{message}</p>
      <DialogActions>
        <Button variant="secondary" onClick={onCancel} disabled={isPending}>
          {cancelLabel}
        </Button>
        <Button onClick={onConfirm} disabled={isPending}>
          {isPending ? pendingLabel : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
