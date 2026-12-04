/**
 * Admin layout
 *
 * The admin frame: an ink sidebar on large screens; on smaller ones a top bar whose menu button
 * shows the same navigation.
 */

import { useState } from 'react';
import { Outlet } from 'react-router';

import { Button } from '@/components/ui/button.component';
import { useAuthStore } from '@/features/auth/auth.store';
import { SignOutButton } from '@/features/auth/sign-out-button.component';

import { AdminNav } from './admin-nav.component';
import { BrandMark } from './brand-mark.component';

export function AdminLayout(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-ink text-paper lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-6 lg:py-6">
          <BrandMark onDark />
          <Button
            variant="secondary"
            className="lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="admin-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </Button>
        </div>
        <div
          id="admin-menu"
          className={`${menuOpen ? 'flex' : 'hidden'} flex-col gap-6 px-4 pb-6 lg:flex lg:flex-1 lg:px-6`}
        >
          <AdminNav onNavigate={() => setMenuOpen(false)} />
          <div className="border-paper/20 flex flex-col gap-3 border-t-2 pt-4 lg:mt-auto">
            <span className="text-meta font-mono break-all">{email}</span>
            <SignOutButton />
          </div>
        </div>
        <div className="hazard-tape h-1.5 lg:hidden" aria-hidden="true" />
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 sm:py-12">
        <div className="max-w-content mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
