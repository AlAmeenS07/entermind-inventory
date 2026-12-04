/**
 * Pagination mapper
 *
 * Builds the pagination block sent with every list.
 */

import type { PaginationResponse } from '@/dtos/pagination.dto';

export function toPaginationResponse(
  page: number,
  limit: number,
  total: number,
): PaginationResponse {
  const pagination: PaginationResponse = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
  return pagination;
}
