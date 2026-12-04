/**
 * Reservation list
 *
 * Picks one of the four states every data view has: loading, error, empty or data.
 * The empty message depends on the status tab.
 */

import type { UseQueryResult } from '@tanstack/react-query';

import { EmptyState } from '@/components/ui/empty-state.component';
import { ErrorState } from '@/components/ui/error-state.component';
import { LoadingRows } from '@/components/ui/loading-rows.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';
import type { ApiError } from '@/lib/api-client';

import {
  type ReservationList as ReservationListData,
  ReservationStatus,
} from './reservation.types';
import { ReservationRow } from './reservation-row.component';

type ReservationListProps = {
  query: UseQueryResult<ReservationListData, ApiError>;
  status: ReservationStatus;
};

const EMPTY_MESSAGES: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: 'No pending reservations. Reserve items from your cart.',
  [ReservationStatus.EXPIRED]: 'No expired reservations.',
  [ReservationStatus.CANCELLED]: 'No cancelled reservations.',
  [ReservationStatus.COMPLETED]: 'No completed reservations yet.',
};

export function ReservationList({ query, status }: ReservationListProps): React.JSX.Element {
  if (query.isPending) {
    return <LoadingRows rows={3} label="Loading reservations" />;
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
        message={EMPTY_MESSAGES[status]}
        action={
          status === ReservationStatus.PENDING ? (
            <TextLink to={ROUTES.HOME}>Browse products</TextLink>
          ) : undefined
        }
      />
    );
  }
  return (
    <ul aria-label="Reservations" className="border-ink bg-surface shadow-hard border-2">
      {query.data.reservations.map((reservation) => (
        <ReservationRow key={reservation.id} reservation={reservation} />
      ))}
    </ul>
  );
}
