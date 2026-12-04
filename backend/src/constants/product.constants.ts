/**
 * Product constants
 *
 * Input limits for products. Quantities and prices are PostgreSQL INTEGER columns, so they
 * must fit in 32 bits; database CHECK constraints also guard the lower bound (>= 0).
 * Also the admin list's status filter (?status=active|inactive|all).
 */

export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 1000;
export const POSTGRES_INT_MAX = 2_147_483_647;

export const ProductStatusFilter = {
  ALL: 'all',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export type ProductStatusFilter = (typeof ProductStatusFilter)[keyof typeof ProductStatusFilter];
