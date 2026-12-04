/**
 * Admin reservations page
 *
 * Coordinates the admin reservations screen: filters (URL), data (query), cancel and its result.
 * If the current page becomes empty (for example its last pending one was cancelled), it steps back.
 */

import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/layout/page-header.component';
import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';
import { Notice, type NoticeMessage } from '@/components/ui/notice.component';
import { Pagination } from '@/components/ui/pagination.component';
import { ADMIN_RESERVATIONS_PAGE_SIZE } from '@/constants/reservation.constants';

import { type AdminReservation, AdminReservationStatusFilter } from './admin-reservation.types';
import { AdminReservationList } from './admin-reservation-list.component';
import { AdminReservationToolbar } from './admin-reservation-toolbar.component';
import { useAdminCancelReservationMutation } from './use-admin-cancel-reservation-mutation';
import { useAdminReservationFilters } from './use-admin-reservation-filters';
import { useAdminReservationsQuery } from './use-admin-reservations-query';

export function AdminReservationsPage(): React.JSX.Element {
  const { filters, setSearch, setStatus, setPage } = useAdminReservationFilters();
  const reservationsQuery = useAdminReservationsQuery(filters);
  const cancelMutation = useAdminCancelReservationMutation();
  const [toCancel, setToCancel] = useState<AdminReservation | null>(null);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const totalPages = reservationsQuery.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (reservationsQuery.data && filters.page > Math.max(totalPages, 1)) {
      setPage(Math.max(totalPages, 1));
    }
  }, [reservationsQuery.data, filters.page, totalPages, setPage]);

  const askToCancel = (reservation: AdminReservation): void => {
    setNotice(null);
    setToCancel(reservation);
  };

  const cancel = (): void => {
    if (!toCancel) {
      return;
    }
    const { email } = toCancel.customer;
    cancelMutation.mutate(toCancel.id, {
      onSuccess: () =>
        setNotice({
          tone: 'success',
          text: `${email}'s reservation was cancelled and its stock released.`,
        }),
      onError: (error) => setNotice({ tone: 'error', text: error.message }),
      onSettled: () => setToCancel(null),
    });
  };

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Back office" title="Reservations" />
      <AdminReservationToolbar
        filters={filters}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />
      <Notice notice={notice} />
      <AdminReservationList
        query={reservationsQuery}
        hasFilters={Boolean(filters.search) || filters.status !== AdminReservationStatusFilter.ALL}
        loadingRows={ADMIN_RESERVATIONS_PAGE_SIZE}
        onCancel={askToCancel}
        cancellingId={cancelMutation.isPending ? (cancelMutation.variables ?? null) : null}
      />
      <Pagination page={filters.page} totalPages={totalPages} onPageChange={setPage} />
      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this reservation?"
        message={`${toCancel?.customer.email ?? 'The customer'} loses the hold, and the items go back on the shelf for other customers.`}
        confirmLabel="Cancel reservation"
        cancelLabel="Keep it"
        pendingLabel="Cancelling…"
        isPending={cancelMutation.isPending}
        onConfirm={cancel}
        onCancel={() => setToCancel(null)}
      />
    </section>
  );
}
