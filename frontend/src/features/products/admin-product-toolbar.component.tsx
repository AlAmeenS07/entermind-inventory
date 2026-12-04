/**
 * Admin product toolbar
 *
 * The search box and the All / Active / Inactive filter above the admin product table.
 */

import { SearchField } from '@/components/ui/search-field.component';
import { SegmentedControl } from '@/components/ui/segmented-control.component';

import type { AdminProductFilters } from './admin-product.types';
import { ProductStatusFilter } from './admin-product.types';

type AdminProductToolbarProps = {
  filters: AdminProductFilters;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: ProductStatusFilter) => void;
};

const STATUS_OPTIONS = [
  { value: ProductStatusFilter.ALL, label: 'All' },
  { value: ProductStatusFilter.ACTIVE, label: 'Active' },
  { value: ProductStatusFilter.INACTIVE, label: 'Inactive' },
] as const;

export function AdminProductToolbar({
  filters,
  onSearchChange,
  onStatusChange,
}: AdminProductToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <div className="sm:flex-1">
        <SearchField
          label="Search by name"
          placeholder="Keyboard"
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
