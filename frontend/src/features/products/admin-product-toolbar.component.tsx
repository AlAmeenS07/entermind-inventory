import { useEffect, useState } from 'react';

import { SegmentedControl } from '@/components/ui/segmented-control.component';
import { TextField } from '@/components/ui/text-field.component';
import { SEARCH_DEBOUNCE_MS } from '@/constants/query.constants';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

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
  // The box updates on every key press; the URL (and the request) only after a short pause.
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(searchText.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onSearchChange(debouncedSearch);
    }
  }, [debouncedSearch, filters.search, onSearchChange]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <div className="sm:flex-1">
        <TextField
          label="Search by name"
          type="search"
          placeholder="Keyboard"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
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
