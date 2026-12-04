/**
 * Product list
 *
 * Picks one of the four states every data view has: loading, error, empty or data.
 * hasSearch changes the empty message when a search is applied.
 */

import type { UseQueryResult } from '@tanstack/react-query';

import { EmptyState } from '@/components/ui/empty-state.component';
import { ErrorState } from '@/components/ui/error-state.component';
import { LoadingCards } from '@/components/ui/loading-cards.component';
import { PRODUCTS_PAGE_SIZE } from '@/constants/product.constants';
import type { ApiError } from '@/lib/api-client';

import type { ProductList as ProductListData } from './product.types';
import { ProductGrid } from './product-grid.component';

type ProductListProps = {
  query: UseQueryResult<ProductListData, ApiError>;
  hasSearch: boolean;
};

export function ProductList({ query, hasSearch }: ProductListProps): React.JSX.Element {
  if (query.isPending) {
    return <LoadingCards cards={PRODUCTS_PAGE_SIZE} label="Loading products" />;
  }
  if (query.isError) {
    return (
      <ErrorState
        message={query.error.message}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }
  if (query.data.products.length === 0) {
    return (
      <EmptyState
        message={
          hasSearch
            ? 'No products match this name. Try another search.'
            : 'No products are available right now. Check back soon.'
        }
      />
    );
  }
  return <ProductGrid products={query.data.products} />;
}
