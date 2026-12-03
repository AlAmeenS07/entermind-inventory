// What an admin sees about a product: stock details and status included.
export type AdminProductResponse = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  totalQuantity: number;
  reservedQuantity: number;
  // totalQuantity - reservedQuantity: what customers can still reserve.
  availableQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
