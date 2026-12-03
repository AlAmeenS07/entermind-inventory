import type { UseQueryResult } from '@tanstack/react-query';

import { EmptyState } from '@/components/ui/empty-state.component';
import { ErrorState } from '@/components/ui/error-state.component';
import { LoadingRows } from '@/components/ui/loading-rows.component';
import type { ApiError } from '@/lib/api-client';

import type {
  AdminReservation,
  AdminReservationList as AdminReservationListData,
} from './admin-reservation.types';
import { AdminReservationTable } from './admin-reservation-table.component';

type AdminReservationListProps = {
  query: UseQueryResult<AdminReservationListData, ApiError>;
  // True when a search or status filter is applied (changes the empty message).
  hasFilters: boolean;
  loadingRows: number;
  onCancel: (reservation: AdminReservation) => void;
  cancellingId: string | null;
};

// Picks one of the four states every data view has: loading, error, empty or data.
export function AdminReservationList({
  query,
  hasFilters,
  loadingRows,
  ...tableProps
}: AdminReservationListProps): React.JSX.Element {
  if (query.isPending) {
    return <LoadingRows rows={loadingRows} label="Loading reservations" />;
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
  if (query.data.reservations.length === 0) {
    return (
      <EmptyState
        message={
          hasFilters
            ? 'No reservations match these filters. Try another email or status.'
            : 'No reservations yet. They appear here as soon as customers reserve.'
        }
      />
    );
  }
  return <AdminReservationTable reservations={query.data.reservations} {...tableProps} />;
}
