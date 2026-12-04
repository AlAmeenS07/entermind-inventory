/**
 * Reservation types
 *
 * Mirror the backend DTOs (backend/src/dtos/reservation.dto.ts): update both in the same commit.
 * - unitPriceMinor is the price per unit when reserved (paise); later price changes do not affect it.
 * - The server already reports an overdue PENDING reservation as EXPIRED.
 * - Dates are ISO strings. While PENDING, the page counts down to expiresAt.
 * - "My reservations" filters live in the URL (?status=&page=).
 */

import type { Pagination } from '@/features/products/product.types';

export const ReservationStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;

export type ReservationStatus = (typeof ReservationStatus)[keyof typeof ReservationStatus];

export const CancelledBy = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
} as const;

export type CancelledBy = (typeof CancelledBy)[keyof typeof CancelledBy];

export type ReservationItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type Reservation = {
  id: string;
  status: ReservationStatus;
  items: ReservationItem[];
  totalMinor: number;
  expiresAt: string;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: CancelledBy | null;
  expiredAt: string | null;
};

export type ReservationLineInput = {
  productId: string;
  quantity: number;
};

export type ReservationList = {
  reservations: Reservation[];
  pagination: Pagination;
};

export type ReservationFilters = {
  status: ReservationStatus;
  page: number;
};
