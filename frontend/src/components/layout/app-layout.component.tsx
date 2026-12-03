import { useState } from 'react';
import { Outlet } from 'react-router';

import { Button } from '@/components/ui/button.component';
import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';
import { useAuthStore } from '@/features/auth/auth.store';
import { useLogoutMutation } from '@/features/auth/use-logout-mutation';

import { BrandMark } from './brand-mark.component';

// ui.md header: an ink bar with the logo left, user and logout right, then a hazard-tape edge.
export function AppLayout(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);
  const logout = useLogoutMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <header className="bg-ink text-paper">
        <div className="max-w-content mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <BrandMark onDark />
          <div className="flex items-center gap-4">
            <span className="text-meta hidden font-mono sm:inline">{email}</span>
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
              Sign out
            </Button>
          </div>
        </div>
        <div className="hazard-tape h-1.5" aria-hidden="true" />
      </header>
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
      <main className="max-w-content mx-auto px-4 py-8 sm:py-12">
        <Outlet />
      </main>
    </>
  );
}
