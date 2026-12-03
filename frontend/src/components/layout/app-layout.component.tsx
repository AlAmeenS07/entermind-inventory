import { Outlet } from 'react-router';

import { Button } from '@/components/ui/button.component';
import { useAuthStore } from '@/features/auth/auth.store';
import { useLogoutMutation } from '@/features/auth/use-logout-mutation';

// ui.md header: text logo left, user and logout right. Pages render below it.
export function AppLayout(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);
  const logout = useLogoutMutation();

  return (
    <>
      <header className="border-line bg-surface border-b">
        <div className="max-w-content mx-auto flex items-center justify-between gap-4 px-4 py-2">
          <span className="font-semibold">Inventory Reservation</span>
          <div className="flex items-center gap-3">
            <span className="text-ink-muted text-meta hidden sm:inline">{email}</span>
            <Button variant="secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
              {logout.isPending ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-content mx-auto p-4">
        <Outlet />
      </main>
    </>
  );
}
