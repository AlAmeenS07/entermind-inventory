/**
 * Admin product list
 *
 * Picks one of the four states every data view has: loading, error, empty or data.
 * hasFilters changes the empty message when a search or status filter is applied.
 */

import type { UseQueryResult } from '@tanstack/react-query';

import { Button } from '@/components/ui/button.component';
import { EmptyState } from '@/components/ui/empty-state.component';
import { ErrorState } from '@/components/ui/error-state.component';
import { LoadingRows } from '@/components/ui/loading-rows.component';
import type { ApiError } from '@/lib/api-client';

import type { AdminProduct, AdminProductList as AdminProductListData } from './admin-product.types';
import { AdminProductTable } from './admin-product-table.component';

type AdminProductListProps = {
  query: UseQueryResult<AdminProductListData, ApiError>;
  hasFilters: boolean;
  loadingRows: number;
  onAdd: () => void;
  onEdit: (product: AdminProduct) => void;
  onAdjustStock: (product: AdminProduct) => void;
  onToggleActive: (product: AdminProduct, isActive: boolean) => void;
  pendingStatusId: string | null;
};

export function AdminProductList({
  query,
  hasFilters,
  loadingRows,
  onAdd,
  ...tableProps
}: AdminProductListProps): React.JSX.Element {
  if (query.isPending) {
    return <LoadingRows rows={loadingRows} label="Loading products" />;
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
    return hasFilters ? (
      <EmptyState message="No products match these filters. Try another name or status." />
    ) : (
      <EmptyState
        message="No products yet. Add the first one."
        action={<Button onClick={onAdd}>Add product</Button>}
      />
    );
  }
  return <AdminProductTable products={query.data.products} {...tableProps} />;
}
