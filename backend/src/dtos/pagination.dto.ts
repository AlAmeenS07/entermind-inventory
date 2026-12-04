/**
 * Pagination DTO
 *
 * Sent with every paginated list, so the client can render page controls.
 */

export type PaginationResponse = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
