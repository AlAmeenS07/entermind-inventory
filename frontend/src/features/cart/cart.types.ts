/**
 * Cart types
 *
 * One cart line. Name, price (integer paise) and the available count are a snapshot from when the
 * product was last added, for display only: the server checks the real stock and price when reserving.
 */

export type CartItem = {
  productId: string;
  name: string;
  priceMinor: number;
  availableQuantity: number;
  quantity: number;
};
