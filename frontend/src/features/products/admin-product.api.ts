/**
 * Admin product API
 *
 * Calls to the admin product endpoints. Every write answers { product }: the product as it is
 * after the change. Stock is sent as a change (+10 / -3), never a new total: the server applies
 * it to the current stock.
 */

import { API_PATHS } from '@/constants/api.constants';
import { ADMIN_PRODUCTS_PAGE_SIZE } from '@/constants/product.constants';
import { apiGet, apiPatch, apiPost } from '@/lib/api-client';

import type {
  AdminProduct,
  AdminProductFilters,
  AdminProductList,
  CreateProductInput,
  UpdateProductInput,
} from './admin-product.types';

type ProductBody = { product: AdminProduct };

const productPath = (id: string): string => `${API_PATHS.ADMIN_PRODUCTS}/${id}`;

export const adminProductApi = {
  async list({ search, status, page }: AdminProductFilters): Promise<AdminProductList> {
    const productList = await apiGet<AdminProductList>(API_PATHS.ADMIN_PRODUCTS, {
      search: search || undefined,
      status,
      page,
      limit: ADMIN_PRODUCTS_PAGE_SIZE,
    });
    return productList;
  },

  async create(input: CreateProductInput): Promise<AdminProduct> {
    const body = await apiPost<ProductBody>(API_PATHS.ADMIN_PRODUCTS, input);
    return body.product;
  },

  async update(id: string, input: UpdateProductInput): Promise<AdminProduct> {
    const body = await apiPatch<ProductBody>(productPath(id), input);
    return body.product;
  },

  async setActive(id: string, isActive: boolean): Promise<AdminProduct> {
    const body = await apiPatch<ProductBody>(`${productPath(id)}/status`, { isActive });
    return body.product;
  },

  async adjustStock(id: string, delta: number): Promise<AdminProduct> {
    const body = await apiPatch<ProductBody>(`${productPath(id)}/stock`, { delta });
    return body.product;
  },
};
