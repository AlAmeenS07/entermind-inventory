import { useSearchParams } from 'react-router';

import type { ProductFilters } from './product.types';

type ProductFiltersControls = {
  filters: ProductFilters;
  setSearch: (search: string) => void;
  setPage: (page: number) => void;
};

// Catalogue filters live in the URL (?search=&page=), so a refresh or the back button keep the
// same view. An invalid page falls back to 1.
export function useProductFilters(): ProductFiltersControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageParam = Number(searchParams.get('page'));
  const filters: ProductFilters = {
    search: searchParams.get('search') ?? '',
    page: Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1,
  };

  // Writes the given values; empty or default ones are removed to keep the URL short.
  const update = (changes: Partial<ProductFilters>): void => {
    const next = { ...filters, ...changes };
    const params = new URLSearchParams();
    if (next.search) params.set('search', next.search);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params, { replace: true });
  };

  return {
    filters,
    // A new search starts again from page 1.
    setSearch: (search) => update({ search, page: 1 }),
    setPage: (page) => update({ page }),
  };
}
