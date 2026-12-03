import { Outlet } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import { SignOutButton } from '@/features/auth/sign-out-button.component';

import { BrandMark } from './brand-mark.component';

// Customer frame (ui.md header): an ink bar with the logo left, user and sign out right,
// then a hazard-tape edge.
export function AppLayout(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);

  return (
    <>
      <header className="bg-ink text-paper">
        <div className="max-w-content mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <BrandMark onDark />
          <div className="flex items-center gap-4">
            <span className="text-meta hidden font-mono sm:inline">{email}</span>
            <SignOutButton />
          </div>
        </div>
        <div className="hazard-tape h-1.5" aria-hidden="true" />
      </header>
      <main className="max-w-content mx-auto px-4 py-8 sm:py-12">
        <Outlet />
      </main>
    </>
  );
}
