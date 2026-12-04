/**
 * Admin reservation toolbar
 *
 * The customer email search and the status filter above the admin reservations table.
 */

import { SearchField } from '@/components/ui/search-field.component';
import { SegmentedControl } from '@/components/ui/segmented-control.component';

import {
  type AdminReservationFilters,
  AdminReservationStatusFilter,
} from './admin-reservation.types';

type AdminReservationToolbarProps = {
  filters: AdminReservationFilters;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: AdminReservationStatusFilter) => void;
};

const STATUS_OPTIONS = [
  { value: AdminReservationStatusFilter.ALL, label: 'All' },
  { value: AdminReservationStatusFilter.PENDING, label: 'Pending' },
  { value: AdminReservationStatusFilter.EXPIRED, label: 'Expired' },
  { value: AdminReservationStatusFilter.CANCELLED, label: 'Cancelled' },
  { value: AdminReservationStatusFilter.COMPLETED, label: 'Completed' },
] as const;

export function AdminReservationToolbar({
  filters,
  onSearchChange,
  onStatusChange,
}: AdminReservationToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
      <div className="lg:flex-1">
        <SearchField
          label="Search by customer email"
          placeholder="asha@example.com"
          value={filters.search}
          onSearch={onSearchChange}
        />
      </div>
      <SegmentedControl
        label="Status"
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={onStatusChange}
      />
    </div>
  );
}
