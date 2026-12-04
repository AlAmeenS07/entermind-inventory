/**
 * App layout
 *
 * The customer frame (ui.md header): an ink bar with the logo on the left and the cart and
 * account menu on the right, then a hazard-tape edge.
 */

import { Link, Outlet } from 'react-router';

import { ROUTES } from '@/constants/routes.constants';

import { AccountMenu } from './account-menu.component';
import { BrandMark } from './brand-mark.component';
import { CartLink } from './cart-link.component';

export function AppLayout(): React.JSX.Element {
  return (
    <>
      <header className="bg-ink text-paper">
        <div className="max-w-content mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <Link to={ROUTES.HOME}>
            <BrandMark onDark />
          </Link>
          <div className="flex items-center gap-3">
            <CartLink />
            <AccountMenu />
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
