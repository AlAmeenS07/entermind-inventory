import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { CART_STORAGE_KEY } from '@/constants/cart.constants';
import type { Product } from '@/features/products/product.types';

import type { CartItem } from './cart.types';

type CartState = {
  // One cart per user id, so two customers sharing a browser never see each other's cart.
  cartsByUser: Record<string, CartItem[]>;
  // Adds one unit (never more than is available) and refreshes the product snapshot.
  addItem: (userId: string, product: Product) => void;
  // 0 removes the line; more than is available is capped.
  setQuantity: (userId: string, productId: string, quantity: number) => void;
  removeItem: (userId: string, productId: string) => void;
  clearCart: (userId: string) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => {
      // Applies a change to one user's list and leaves every other user's cart untouched.
      const updateCart = (userId: string, change: (items: CartItem[]) => CartItem[]): void => {
        set((state) => ({
          cartsByUser: { ...state.cartsByUser, [userId]: change(state.cartsByUser[userId] ?? []) },
        }));
      };

      return {
        cartsByUser: {},
        addItem: (userId, product) =>
          updateCart(userId, (items) => {
            const existing = items.find((item) => item.productId === product.id);
            const quantity = Math.min((existing?.quantity ?? 0) + 1, product.availableQuantity);
            if (quantity === 0) {
              return items;
            }
            const item: CartItem = {
              productId: product.id,
              name: product.name,
              priceMinor: product.priceMinor,
              availableQuantity: product.availableQuantity,
              quantity,
            };
            return existing
              ? items.map((line) => (line.productId === product.id ? item : line))
              : [...items, item];
          }),
        setQuantity: (userId, productId, quantity) =>
          updateCart(userId, (items) =>
            items.flatMap((item) => {
              if (item.productId !== productId) {
                return [item];
              }
              const capped = Math.min(quantity, item.availableQuantity);
              return capped > 0 ? [{ ...item, quantity: capped }] : [];
            }),
          ),
        removeItem: (userId, productId) =>
          updateCart(userId, (items) => items.filter((item) => item.productId !== productId)),
        clearCart: (userId) => updateCart(userId, () => []),
      };
    },
    {
      name: CART_STORAGE_KEY,
      version: 1,
      // Only the data is saved, never the functions.
      partialize: (state) => ({ cartsByUser: state.cartsByUser }),
    },
  ),
);
