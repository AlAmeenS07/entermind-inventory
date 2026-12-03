// Mirror the backend DTOs (backend/src/dtos/reservation.dto.ts): update both in the same commit.

import type { Pagination } from '@/features/products/product.types';

import { type Reservation, ReservationStatus } from './reservation.types';

// The admin also sees whose reservation it is.
export type AdminReservation = Reservation & {
  customer: { id: string; email: string };
};

export type AdminReservationList = {
  reservations: AdminReservation[];
  pagination: Pagination;
};

// The status filter: every status, or one of them.
export const AdminReservationStatusFilter = {
  ALL: 'ALL',
  ...ReservationStatus,
} as const;

export type AdminReservationStatusFilter =
  (typeof AdminReservationStatusFilter)[keyof typeof AdminReservationStatusFilter];

// The table filters, kept in the URL (?search=&status=&page=). search matches the customer email.
export type AdminReservationFilters = {
  search: string;
  status: AdminReservationStatusFilter;
  page: number;
};
