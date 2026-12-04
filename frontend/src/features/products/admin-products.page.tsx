/**
 * Admin products page
 *
 * Coordinates the admin product screen: filters (URL), data (query), dialogs and the last result.
 * - If the current page becomes empty (for example its last product was deactivated), it steps back.
 * - Turning a product off hides it from customers, so it asks first; turning it on does not.
 */

import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/layout/page-header.component';
import { Button } from '@/components/ui/button.component';
import { Notice, type NoticeMessage } from '@/components/ui/notice.component';
import { Pagination } from '@/components/ui/pagination.component';
import { ADMIN_PRODUCTS_PAGE_SIZE } from '@/constants/product.constants';

import { type AdminProduct, ProductStatusFilter } from './admin-product.types';
import { AdminProductDialogs, type ProductDialogState } from './admin-product-dialogs.component';
import { AdminProductList } from './admin-product-list.component';
import { AdminProductToolbar } from './admin-product-toolbar.component';
import { useAdminProductFilters } from './use-admin-product-filters';
import { useAdminProductsQuery } from './use-admin-products-query';
import { useProductStatusMutation } from './use-product-status-mutation';

export function AdminProductsPage(): React.JSX.Element {
  const { filters, setSearch, setStatus, setPage } = useAdminProductFilters();
  const productsQuery = useAdminProductsQuery(filters);
  const activate = useProductStatusMutation();
  const [dialog, setDialog] = useState<ProductDialogState>(null);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const totalPages = productsQuery.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (productsQuery.data && filters.page > Math.max(totalPages, 1)) {
      setPage(Math.max(totalPages, 1));
    }
  }, [productsQuery.data, filters.page, totalPages, setPage]);

  const openDialog = (next: ProductDialogState): void => {
    setNotice(null);
    setDialog(next);
  };

  const finish = (tone: NoticeMessage['tone']) => (text: string) => {
    setDialog(null);
    setNotice({ tone, text });
  };

  const toggleActive = (product: AdminProduct, isActive: boolean): void => {
    if (!isActive) {
      openDialog({ type: 'deactivate', product });
      return;
    }
    setNotice(null);
    activate.mutate(
      { id: product.id, isActive: true },
      {
        onSuccess: (updated) =>
          setNotice({ tone: 'success', text: `${updated.name} is active again.` }),
        onError: (error) => setNotice({ tone: 'error', text: error.message }),
      },
    );
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader tag="Back office" title="Products" />
        <Button onClick={() => openDialog({ type: 'create' })}>Add product</Button>
      </div>
      <AdminProductToolbar
        filters={filters}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />
      <Notice notice={notice} />
      <AdminProductList
        query={productsQuery}
        hasFilters={Boolean(filters.search) || filters.status !== ProductStatusFilter.ALL}
        loadingRows={ADMIN_PRODUCTS_PAGE_SIZE}
        onAdd={() => openDialog({ type: 'create' })}
        onEdit={(product) => openDialog({ type: 'edit', product })}
        onAdjustStock={(product) => openDialog({ type: 'stock', product })}
        onToggleActive={toggleActive}
        pendingStatusId={activate.isPending ? (activate.variables?.id ?? null) : null}
      />
      <Pagination page={filters.page} totalPages={totalPages} onPageChange={setPage} />
      <AdminProductDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onDone={finish('success')}
        onError={finish('error')}
      />
    </section>
  );
}
