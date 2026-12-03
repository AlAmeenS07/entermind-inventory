// Mirror the backend DTOs (backend/src/dtos/reservation.dto.ts): update both in the same commit.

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
  // Price per unit when reserved (paise); later price changes do not affect it.
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type Reservation = {
  id: string;
  // The server already reports an overdue PENDING reservation as EXPIRED.
  status: ReservationStatus;
  items: ReservationItem[];
  totalMinor: number;
  // ISO dates. expiresAt matters while PENDING: the page counts down to it.
  expiresAt: string;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: CancelledBy | null;
  expiredAt: string | null;
};

// One line of POST /reservations.
export type ReservationLineInput = {
  productId: string;
  quantity: number;
};

export type ReservationList = {
  reservations: Reservation[];
  pagination: Pagination;
};

// "My reservations" filters, kept in the URL (?status=&page=).
export type ReservationFilters = {
  status: ReservationStatus;
  page: number;
};
