/**
 * Admin navigation
 *
 * The admin sections (Products, Reservations). onNavigate lets the mobile menu close after a
 * link is chosen.
 */

import { NavLink } from 'react-router';

import { ROUTES } from '@/constants/routes.constants';

type AdminNavProps = {
  onNavigate: () => void;
};

const ADMIN_NAV_ITEMS = [
  { label: 'Products', to: ROUTES.ADMIN_PRODUCTS },
  { label: 'Reservations', to: ROUTES.ADMIN_RESERVATIONS },
] as const;

const LINK_BASE =
  'rounded-control flex min-h-11 items-center border-2 px-3 font-black tracking-wide uppercase transition-colors duration-150';

export function AdminNav({ onNavigate }: AdminNavProps): React.JSX.Element {
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-col gap-2">
        {ADMIN_NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `${LINK_BASE} ${
                  isActive
                    ? 'border-paper bg-signal text-ink'
                    : 'text-paper hover:border-paper/40 border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
