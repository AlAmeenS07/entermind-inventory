// Limits for product input. Quantities and prices are PostgreSQL INTEGER columns, so they must fit
// in 32 bits; the database CHECK constraints guard the lower bounds (>= 0) as well.
export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 1000;
export const POSTGRES_INT_MAX = 2_147_483_647;

// Admin list filter by status (?status=active|inactive|all).
export const ProductStatusFilter = {
  ALL: 'all',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export type ProductStatusFilter = (typeof ProductStatusFilter)[keyof typeof ProductStatusFilter];
