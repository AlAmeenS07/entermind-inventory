import { useAuthStore } from '@/features/auth/auth.store';
import type { Product } from '@/features/products/product.types';

import { useCartStore } from './cart.store';
import type { CartItem } from './cart.types';

// A stable empty list, so a user without a cart does not re-render on every store change.
const NO_ITEMS: CartItem[] = [];

type CartControls = {
  items: CartItem[];
  // Units across all lines, e.g. 2 keyboards + 1 mouse = 3.
  totalQuantity: number;
  totalMinor: number;
  add: (product: Product) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

// The signed-in user's cart, with actions that already know whose cart it is.
export function useCart(): CartControls {
  const userId = useAuthStore((state) => state.user?.id) ?? '';
  const items = useCartStore((state) => state.cartsByUser[userId] ?? NO_ITEMS);
  const addItem = useCartStore((state) => state.addItem);
  const setItemQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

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
  };
}
