/**
 * Product constants
 *
 * - Mirror the backend's product limits for form hints only: the backend always validates again.
 *   Prices (paise) and quantities are PostgreSQL INTEGER columns.
 * - Page sizes: 10 rows in the admin table, 12 cards in the catalogue (fills 2 or 3 columns evenly).
 */

export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 1000;
export const POSTGRES_INT_MAX = 2_147_483_647;

export const ADMIN_PRODUCTS_PAGE_SIZE = 10;

export const PRODUCTS_PAGE_SIZE = 12;
