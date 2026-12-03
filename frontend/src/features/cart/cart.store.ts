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
  // The server's current stock after a failed reserve, so the stepper cannot go above it.
  setAvailable: (userId: string, productId: string, availableQuantity: number) => void;
  // The idempotency key of this cart's checkout. Every retry of the same cart sends the same key,
  // so a reserve that worked but whose answer got lost is never made twice. Saved with the cart,
  // so it survives a page reload.
  checkoutKeysByUser: Record<string, string>;
  // Returns the current key, creating one on the first attempt.
  getCheckoutKey: (userId: string) => string;
  // Forgets the key, so the next attempt starts a new checkout.
  clearCheckoutKey: (userId: string) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => {
      // Applies a change to one user's list and leaves every other user's cart untouched.
      // A changed cart is a new checkout, so its old key is dropped: the server refuses a key
      // reused with different items.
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
      // Only the data is saved, never the functions.
      partialize: (state) => ({
        cartsByUser: state.cartsByUser,
        checkoutKeysByUser: state.checkoutKeysByUser,
      }),
    },
  ),
);
