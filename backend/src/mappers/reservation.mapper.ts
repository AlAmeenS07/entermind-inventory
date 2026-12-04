/**
 * Reservation mappers
 *
 * Turn a database reservation into the customer or admin response.
 * A PENDING reservation past its deadline is shown as EXPIRED, even before the expiry job
 * has marked it, so the customer never sees a misleading "pending".
 */

import type {
  AdminReservationResponse,
  ReservationItemResponse,
  ReservationResponse,
} from '@/dtos/reservation.dto';
import { ReservationStatus } from '@/generated/prisma/client';
import type { ReservationDetail } from '@/interfaces/reservation/reservation.repository.interface';

function effectiveStatus(reservation: ReservationDetail, now: Date): ReservationStatus {
  const isOverdue =
    reservation.status === ReservationStatus.PENDING && reservation.expiresAt <= now;
  const status = isOverdue ? ReservationStatus.EXPIRED : reservation.status;
  return status;
}

export function toReservationResponse(
  reservation: ReservationDetail,
  now: Date = new Date(),
): ReservationResponse {
  const items: ReservationItemResponse[] = reservation.items.map((item) => ({
    productId: item.productId,
    productName: item.product.name,
    quantity: item.quantity,
    unitPriceMinor: item.unitPriceMinor,
    lineTotalMinor: item.unitPriceMinor * item.quantity,
  }));

  const response: ReservationResponse = {
    id: reservation.id,
    status: effectiveStatus(reservation, now),
    items,
    totalMinor: items.reduce((sum, item) => sum + item.lineTotalMinor, 0),
    expiresAt: reservation.expiresAt.toISOString(),
    createdAt: reservation.createdAt.toISOString(),
    completedAt: reservation.completedAt?.toISOString() ?? null,
    cancelledAt: reservation.cancelledAt?.toISOString() ?? null,
    cancelledBy: reservation.cancelledBy,
    expiredAt: reservation.expiredAt?.toISOString() ?? null,
  };
  return response;
}

export function toAdminReservationResponse(
  reservation: ReservationDetail,
  now: Date = new Date(),
): AdminReservationResponse {
  const response: AdminReservationResponse = {
    ...toReservationResponse(reservation, now),
    customer: { id: reservation.user.id, email: reservation.user.email },
  };
  return response;
}
