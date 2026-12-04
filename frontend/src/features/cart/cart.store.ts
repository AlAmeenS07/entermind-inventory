/**
 * Cart store
 *
 * Carts saved in localStorage (Zustand persist; only the data, never the functions).
 * - One cart per user id, so two customers sharing a browser never see each other's cart.
 * - Adding never goes above the available count; setting 0 removes the line.
 * - setAvailable caps a line at the server's current stock after a failed reserve.
 * - Each cart has one idempotency key for its checkout, saved with the cart so it survives a
 *   reload. Every retry of the same cart sends the same key, so a reserve that worked but whose
 *   answer got lost is never made twice.
 * - Any change to a cart drops its key, because the server refuses a key reused with different items.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { CART_STORAGE_KEY } from '@/constants/cart.constants';
import type { Product } from '@/features/products/product.types';

import type { CartItem } from './cart.types';

type CartState = {
  cartsByUser: Record<string, CartItem[]>;
  addItem: (userId: string, product: Product) => void;
  setQuantity: (userId: string, productId: string, quantity: number) => void;
  removeItem: (userId: string, productId: string) => void;
  clearCart: (userId: string) => void;
  setAvailable: (userId: string, productId: string, availableQuantity: number) => void;
  checkoutKeysByUser: Record<string, string>;
  getCheckoutKey: (userId: string) => string;
  clearCheckoutKey: (userId: string) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => {
      const updateCart = (userId: string, change: (items: CartItem[]) => CartItem[]): void => {
        set((state) => {
          const { [userId]: _droppedKey, ...otherKeys } = state.checkoutKeysByUser;
          return {
            cartsByUser: {
              ...state.cartsByUser,
              [userId]: change(state.cartsByUser[userId] ?? []),
            },
            checkoutKeysByUser: otherKeys,
          };
        });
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
        setAvailable: (userId, productId, availableQuantity) =>
          updateCart(userId, (items) =>
            items.map((item) =>
              item.productId === productId ? { ...item, availableQuantity } : item,
            ),
          ),
        checkoutKeysByUser: {},
        getCheckoutKey: (userId) => {
          const existing = get().checkoutKeysByUser[userId];
          if (existing) {
            return existing;
          }
          const key = crypto.randomUUID();
          set((state) => ({ checkoutKeysByUser: { ...state.checkoutKeysByUser, [userId]: key } }));
          return key;
        },
        clearCheckoutKey: (userId) =>
          set((state) => {
            const { [userId]: _droppedKey, ...otherKeys } = state.checkoutKeysByUser;
            return { checkoutKeysByUser: otherKeys };
          }),
      };
    },
    {
      name: CART_STORAGE_KEY,
      version: 1,
      partialize: (state) => ({
        cartsByUser: state.cartsByUser,
        checkoutKeysByUser: state.checkoutKeysByUser,
      }),
    },
  ),
);
