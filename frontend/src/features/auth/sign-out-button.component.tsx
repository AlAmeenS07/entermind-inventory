/**
 * Sign-out button
 *
 * "Sign out" that asks for confirmation first. Used by the admin sidebar.
 */

import { useState } from 'react';

import { Button } from '@/components/ui/button.component';

import { SignOutDialog } from './sign-out-dialog.component';

type SignOutButtonProps = {
  className?: string;
};

export function SignOutButton({ className = '' }: SignOutButtonProps): React.JSX.Element {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" className={className} onClick={() => setConfirmOpen(true)}>
        Sign out
      </Button>
      <SignOutDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} />
    </>
  );
}
