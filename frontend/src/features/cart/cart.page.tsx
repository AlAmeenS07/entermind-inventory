/**
 * Cart page
 *
 * The signed-in customer's cart, saved in this browser (localStorage). A changed cart is a new
 * checkout, so the last failure message is cleared.
 */

import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header.component';
import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';
import { EmptyState } from '@/components/ui/empty-state.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

import { CartItem } from './cart-item.component';
import { CartSummary } from './cart-summary.component';
import { useCart } from './use-cart';
import { useReserveCart } from './use-reserve-cart';

export function CartPage(): React.JSX.Element {
  const cart = useCart();
  const checkout = useReserveCart();
  const [confirmClear, setConfirmClear] = useState(false);

  const clear = (): void => {
    checkout.reset();
    cart.clear();
    setConfirmClear(false);
  };

  const changeQuantity = (productId: string, quantity: number): void => {
    checkout.reset();
    cart.setQuantity(productId, quantity);
  };

  const remove = (productId: string): void => {
    checkout.reset();
    cart.remove(productId);
  };

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Your selection" title="Cart" />
      {cart.items.length === 0 ? (
        <EmptyState
          message="Your cart is empty."
          action={<TextLink to={ROUTES.HOME}>Browse products</TextLink>}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <ul
            aria-label="Cart items"
            className="border-ink bg-surface shadow-hard border-2 lg:col-span-2"
          >
            {cart.items.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onQuantityChange={(quantity) => changeQuantity(item.productId, quantity)}
                onRemove={() => remove(item.productId)}
                problem={
                  checkout.lineProblem?.productId === item.productId
                    ? checkout.lineProblem.message
                    : undefined
                }
              />
            ))}
          </ul>
          <CartSummary
            totalQuantity={cart.totalQuantity}
            totalMinor={cart.totalMinor}
            onReserve={checkout.reserve}
            isReserving={checkout.isReserving}
            error={checkout.error}
            canRetry={checkout.canRetry}
            onClear={() => setConfirmClear(true)}
          />
        </div>
      )}
      <ConfirmDialog
        open={confirmClear}
        title="Empty the cart?"
        message="Every product will be removed from your cart."
        confirmLabel="Empty cart"
        pendingLabel="Emptying…"
        isPending={false}
        onConfirm={clear}
        onCancel={() => setConfirmClear(false)}
      />
    </section>
  );
}
