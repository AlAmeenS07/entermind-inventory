// Mirror the backend's product rules (backend/src/constants/product.constants.ts), for form hints
// only: the backend always validates again.
export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 1000;
// Prices (in paise) and quantities are PostgreSQL INTEGER columns.
export const POSTGRES_INT_MAX = 2_147_483_647;

// Rows per page in the admin product table.
export const ADMIN_PRODUCTS_PAGE_SIZE = 10;

// Cards per page in the customer catalogue: fills 2 or 3 columns evenly.
export const PRODUCTS_PAGE_SIZE = 12;
