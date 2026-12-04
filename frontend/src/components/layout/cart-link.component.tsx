/**
 * Cart link
 *
 * The header shortcut to the cart, showing the number of units in it.
 */

import { NavLink } from 'react-router';

import { ROUTES } from '@/constants/routes.constants';
import { useCart } from '@/features/cart/use-cart';

export function CartLink(): React.JSX.Element {
  const { totalQuantity } = useCart();

  return (
    <NavLink
      to={ROUTES.CART}
      aria-label={`Cart, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`}
      className={({ isActive }) =>
        `rounded-control text-meta flex min-h-11 items-center gap-2 border-2 px-3 font-black tracking-wide uppercase transition-colors duration-150 motion-reduce:transition-none ${
          isActive
            ? 'border-signal bg-signal text-ink'
            : 'border-paper hover:bg-paper hover:text-ink'
        }`
      }
    >
      Cart
      <span className="bg-paper text-ink text-tag min-w-6 px-1.5 py-0.5 text-center font-mono">
        {totalQuantity}
      </span>
    </NavLink>
  );
}
