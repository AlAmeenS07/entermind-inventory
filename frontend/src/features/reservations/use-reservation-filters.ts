/**
 * useReservationFilters
 *
 * The open tab and page live in the URL (?status=&page=), so a refresh, the back button from a
 * reservation, or a shared link show the same list. Pending is the default tab.
 * Default values are left out to keep the URL short, and another tab starts again from page 1.
 */

import { useSearchParams } from 'react-router';

import { type ReservationFilters, ReservationStatus } from './reservation.types';

const STATUS_VALUES: readonly string[] = Object.values(ReservationStatus);

function isStatus(value: string | null): value is ReservationStatus {
  return value !== null && STATUS_VALUES.includes(value);
}

type ReservationFiltersControls = {
  filters: ReservationFilters;
  setStatus: (status: ReservationStatus) => void;
  setPage: (page: number) => void;
};

export function useReservationFilters(): ReservationFiltersControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = searchParams.get('status');
  const pageParam = Number(searchParams.get('page'));
  const filters: ReservationFilters = {
    status: isStatus(statusParam) ? statusParam : ReservationStatus.PENDING,
    page: Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1,
  };

  const update = (next: ReservationFilters): void => {
    const params = new URLSearchParams();
    if (next.status !== ReservationStatus.PENDING) params.set('status', next.status);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params, { replace: true });
  };

  return {
    filters,
    setStatus: (status) => update({ status, page: 1 }),
    setPage: (page) => update({ ...filters, page }),
  };
}
