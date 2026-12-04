/**
 * Sign-out dialog
 *
 * The "Sign out?" confirmation. Kept apart from any button, so a menu can open it and then close.
 */

import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';

import { useLogoutMutation } from './use-logout-mutation';

type SignOutDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function SignOutDialog({ open, onClose }: SignOutDialogProps): React.JSX.Element {
  const logout = useLogoutMutation();

  return (
    <ConfirmDialog
      open={open}
      title="Sign out?"
      message="You will need to sign in again to reserve or manage stock."
      confirmLabel="Sign out"
      pendingLabel="Signing out…"
      isPending={logout.isPending}
      onConfirm={() => logout.mutate()}
      onCancel={onClose}
    />
  );
}
