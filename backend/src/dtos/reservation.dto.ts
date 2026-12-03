import type { PaginationResponse } from '@/dtos/pagination.dto';
import type { CancelledBy, ReservationStatus } from '@/generated/prisma/client';

export type ReservationItemResponse = {
  productId: string;
  productName: string;
  quantity: number;
  // Price per unit when reserved (paise); later price changes do not affect it.
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type ReservationResponse = {
  id: string;
  status: ReservationStatus;
  items: ReservationItemResponse[];
  totalMinor: number;
  // ISO dates. expiresAt matters while PENDING: the client counts down to it.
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

// The admin sees whose reservation it is.
export type AdminReservationResponse = ReservationResponse & {
  customer: { id: string; email: string };
};

export type AdminReservationListResponse = {
  reservations: AdminReservationResponse[];
  pagination: PaginationResponse;
};
