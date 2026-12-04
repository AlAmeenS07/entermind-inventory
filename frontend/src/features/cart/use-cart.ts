/**
 * useCart
 *
 * The signed-in user's cart, with actions that already know whose cart it is.
 * - totalQuantity is the units across all lines (2 keyboards + 1 mouse = 3).
 * - checkoutKey() is the same for every attempt to reserve this cart; a changed cart gets a new one.
 * - A stable empty list is used for users without a cart, so they do not re-render on every change.
 */

import { useAuthStore } from '@/features/auth/auth.store';
import type { Product } from '@/features/products/product.types';

import { useCartStore } from './cart.store';
import type { CartItem } from './cart.types';

const NO_ITEMS: CartItem[] = [];

type CartControls = {
  items: CartItem[];
  totalQuantity: number;
  totalMinor: number;
  add: (product: Product) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setAvailable: (productId: string, availableQuantity: number) => void;
  checkoutKey: () => string;
  clearCheckoutKey: () => void;
};

export function useCart(): CartControls {
  const userId = useAuthStore((state) => state.user?.id) ?? '';
  const items = useCartStore((state) => state.cartsByUser[userId] ?? NO_ITEMS);
  const addItem = useCartStore((state) => state.addItem);
  const setItemQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const setItemAvailable = useCartStore((state) => state.setAvailable);
  const getCheckoutKey = useCartStore((state) => state.getCheckoutKey);
  const clearKey = useCartStore((state) => state.clearCheckoutKey);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalMinor = items.reduce((sum, item) => sum + item.priceMinor * item.quantity, 0);

  return {
    items,
    totalQuantity,
    totalMinor,
    add: (product) => addItem(userId, product),
    setQuantity: (productId, quantity) => setItemQuantity(userId, productId, quantity),
    remove: (productId) => removeItem(userId, productId),
    clear: () => clearCart(userId),
    setAvailable: (productId, availableQuantity) =>
      setItemAvailable(userId, productId, availableQuantity),
    checkoutKey: () => getCheckoutKey(userId),
    clearCheckoutKey: () => clearKey(userId),
  };
}
