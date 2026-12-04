/**
 * Products page
 *
 * The customer catalogue: search by name and page through active products. If the page in the
 * URL is past the last page (for example products were removed), it steps back.
 */

import { useEffect } from 'react';

import { PageHeader } from '@/components/layout/page-header.component';
import { Pagination } from '@/components/ui/pagination.component';
import { SearchField } from '@/components/ui/search-field.component';

import { ProductList } from './product-list.component';
import { useProductFilters } from './use-product-filters';
import { useProductsQuery } from './use-products-query';

export function ProductsPage(): React.JSX.Element {
  const { filters, setSearch, setPage } = useProductFilters();
  const productsQuery = useProductsQuery(filters);

  const totalPages = productsQuery.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (productsQuery.data && filters.page > Math.max(totalPages, 1)) {
      setPage(Math.max(totalPages, 1));
    }
  }, [productsQuery.data, filters.page, totalPages, setPage]);

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Catalogue" title="Products" />
      <SearchField
        label="Search by name"
        placeholder="Keyboard"
        value={filters.search}
        onSearch={setSearch}
      />
      <ProductList query={productsQuery} hasSearch={Boolean(filters.search)} />
      <Pagination page={filters.page} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
