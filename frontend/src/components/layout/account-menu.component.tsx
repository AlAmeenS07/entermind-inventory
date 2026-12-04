/**
 * Account menu
 *
 * The customer's account button in the header: opens Profile, Cart, Reservations and Sign out.
 * It closes on a link click, a click outside, or Escape. Phones show only the initial, so the
 * header fits on one line.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { NavLink } from 'react-router';

import { ROUTES } from '@/constants/routes.constants';
import { useAuthStore } from '@/features/auth/auth.store';
import { SignOutDialog } from '@/features/auth/sign-out-dialog.component';
import { useCart } from '@/features/cart/use-cart';

const MENU_ITEMS = [
  { label: 'Profile', to: ROUTES.PROFILE },
  { label: 'Cart', to: ROUTES.CART },
  { label: 'Reservations', to: ROUTES.RESERVATIONS },
] as const;

const ITEM_CLASSES =
  'flex w-full items-center justify-between gap-4 px-4 py-3 text-left font-semibold ' +
  'transition-colors duration-150 motion-reduce:transition-none';

export function AccountMenu(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email) ?? '';
  const { totalQuantity } = useCart();
  const [open, setOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnOutsideClick = (event: PointerEvent): void => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const openSignOut = (): void => {
    setOpen(false);
    setSignOutOpen(true);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="border-paper rounded-control text-meta hover:bg-paper hover:text-ink flex min-h-11 items-center gap-2 border-2 px-3 font-black tracking-wide uppercase transition-colors duration-150 motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="bg-signal text-ink text-tag px-1.5 py-0.5 font-mono">
          {email.charAt(0).toUpperCase()}
        </span>
        <span className="hidden sm:inline">Account</span>
        <span aria-hidden="true">▾</span>
      </button>

      {open && (
        <div
          id={panelId}
          className="border-ink bg-surface text-ink shadow-hard absolute right-0 z-10 mt-2 w-64 border-2"
        >
          <p className="border-line text-meta border-b px-4 py-3">
            <span className="text-ink-muted block">Signed in as</span>
            <span className="block truncate font-mono">{email}</span>
          </p>
          <nav aria-label="Account">
            <ul>
              {MENU_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `${ITEM_CLASSES} ${isActive ? 'bg-signal' : 'hover:bg-paper'}`
                    }
                  >
                    {item.label}
                    {item.to === ROUTES.CART && totalQuantity > 0 && (
                      <span className="font-mono">{totalQuantity}</span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            onClick={openSignOut}
            className={`${ITEM_CLASSES} border-line text-danger hover:bg-paper border-t`}
          >
            Sign out
          </button>
        </div>
      )}

      <SignOutDialog open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </div>
  );
}
