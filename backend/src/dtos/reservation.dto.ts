/**
 * Reservation DTOs
 *
 * - unitPriceMinor is the price per unit when reserved (paise); later price changes do not affect it.
 * - Dates are ISO strings. While PENDING, the client counts down to expiresAt.
 * - The admin view also shows whose reservation it is.
 */

import type { PaginationResponse } from '@/dtos/pagination.dto';
import type { CancelledBy, ReservationStatus } from '@/generated/prisma/client';

export type ReservationItemResponse = {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type ReservationResponse = {
  id: string;
  status: ReservationStatus;
  items: ReservationItemResponse[];
  totalMinor: number;
  expiresAt: string;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: CancelledBy | null;
  expiredAt: string | null;
};

export type ReservationListResponse = {
  reservations: ReservationResponse[];
  pagination: PaginationResponse;
};

export type AdminReservationResponse = ReservationResponse & {
  customer: { id: string; email: string };
};

export type AdminReservationListResponse = {
  reservations: AdminReservationResponse[];
  pagination: PaginationResponse;
};
