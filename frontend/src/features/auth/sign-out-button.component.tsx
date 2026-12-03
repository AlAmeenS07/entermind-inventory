import { useState } from 'react';

import { Button } from '@/components/ui/button.component';
import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';

import { useLogoutMutation } from './use-logout-mutation';

type SignOutButtonProps = {
  className?: string;
};

// "Sign out" that asks for confirmation first. Used by the customer header and the admin sidebar.
export function SignOutButton({ className = '' }: SignOutButtonProps): React.JSX.Element {
  const logout = useLogoutMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" className={className} onClick={() => setConfirmOpen(true)}>
        Sign out
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        title="Sign out?"
        message="You will need to sign in again to reserve or manage stock."
        confirmLabel="Sign out"
        pendingLabel="Signing out…"
        isPending={logout.isPending}
        onConfirm={() => logout.mutate()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
