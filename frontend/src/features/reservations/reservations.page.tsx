/**
 * Reservations page
 *
 * The customer's reservations, one status at a time; each row opens its page.
 */

import { PageHeader } from '@/components/layout/page-header.component';
import { Pagination } from '@/components/ui/pagination.component';
import { SegmentedControl } from '@/components/ui/segmented-control.component';

import { ReservationStatus } from './reservation.types';
import { ReservationList } from './reservation-list.component';
import { useReservationFilters } from './use-reservation-filters';
import { useReservationsQuery } from './use-reservations-query';

const STATUS_OPTIONS = [
  { value: ReservationStatus.PENDING, label: 'Pending' },
  { value: ReservationStatus.EXPIRED, label: 'Expired' },
  { value: ReservationStatus.CANCELLED, label: 'Cancelled' },
  { value: ReservationStatus.COMPLETED, label: 'Completed' },
] as const;

export function ReservationsPage(): React.JSX.Element {
  const { filters, setStatus, setPage } = useReservationFilters();
  const query = useReservationsQuery(filters);

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Your orders" title="Reservations" />
      <SegmentedControl
        label="Show"
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={setStatus}
      />
      <ReservationList query={query} status={filters.status} />
      {query.data && (
        <Pagination
          page={filters.page}
          totalPages={query.data.pagination.totalPages}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}
