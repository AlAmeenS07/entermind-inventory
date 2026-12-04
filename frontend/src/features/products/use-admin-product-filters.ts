/**
 * useAdminProductFilters
 *
 * The admin filters live in the URL (?search=&status=&page=), so a refresh, the back button or a
 * shared link keep the same view.
 * - Invalid values in the URL fall back to the defaults.
 * - Empty or default values are removed, to keep the URL short.
 * - A new search or status starts again from page 1.
 */

import { useSearchParams } from 'react-router';

import { type AdminProductFilters, ProductStatusFilter } from './admin-product.types';

const STATUS_VALUES: readonly string[] = Object.values(ProductStatusFilter);

function isStatusFilter(value: string | null): value is ProductStatusFilter {
  return value !== null && STATUS_VALUES.includes(value);
}

type AdminProductFiltersControls = {
  filters: AdminProductFilters;
  setSearch: (search: string) => void;
  setStatus: (status: ProductStatusFilter) => void;
  setPage: (page: number) => void;
};

export function useAdminProductFilters(): AdminProductFiltersControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = searchParams.get('status');
  const pageParam = Number(searchParams.get('page'));
  const filters: AdminProductFilters = {
    search: searchParams.get('search') ?? '',
    status: isStatusFilter(statusParam) ? statusParam : ProductStatusFilter.ALL,
    page: Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1,
  };

  const update = (changes: Partial<AdminProductFilters>): void => {
    const next = { ...filters, ...changes };
    const params = new URLSearchParams();
    if (next.search) params.set('search', next.search);
    if (next.status !== ProductStatusFilter.ALL) params.set('status', next.status);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params, { replace: true });
  };

  return {
    filters,
    setSearch: (search) => update({ search, page: 1 }),
    setStatus: (status) => update({ status, page: 1 }),
    setPage: (page) => update({ page }),
  };
}
