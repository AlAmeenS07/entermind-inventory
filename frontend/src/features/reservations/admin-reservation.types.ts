/**
 * Admin reservation types
 *
 * Mirror the backend DTOs (backend/src/dtos/reservation.dto.ts): update both in the same commit.
 * The admin also sees whose reservation it is. The table filters live in the URL
 * (?search=&status=&page=); search matches the customer's email, and ALL means every status.
 */

import type { Pagination } from '@/features/products/product.types';

import { type Reservation, ReservationStatus } from './reservation.types';

export type AdminReservation = Reservation & {
  customer: { id: string; email: string };
};

export type AdminReservationList = {
  reservations: AdminReservation[];
  pagination: Pagination;
};

export const AdminReservationStatusFilter = {
  ALL: 'ALL',
  ...ReservationStatus,
} as const;

export type AdminReservationStatusFilter =
  (typeof AdminReservationStatusFilter)[keyof typeof AdminReservationStatusFilter];

export type AdminReservationFilters = {
  search: string;
  status: AdminReservationStatusFilter;
  page: number;
};
