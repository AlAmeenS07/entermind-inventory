/**
 * Reserve problem
 *
 * Finds the cart line a failed reserve was about: which product, what to tell the customer, and
 * the server's current stock when it sent one. Returns null when the error is not about one
 * product (network error, server error…).
 */

import { ReservationErrorCode } from '@/constants/reservation.constants';
import type { ApiError } from '@/lib/api-client';

export type LineProblem = {
  productId: string;
  message: string;
  availableQuantity?: number;
};

function hasProductId(details: unknown): details is { productId: string } {
  return (
    typeof details === 'object' &&
    details !== null &&
    'productId' in details &&
    typeof details.productId === 'string'
  );
}

export function lineProblemOf(error: ApiError | null): LineProblem | null {
  if (!error || !hasProductId(error.details)) {
    return null;
  }
  const { productId } = error.details;

  if (error.code === ReservationErrorCode.PRODUCT_UNAVAILABLE) {
    const problem: LineProblem = {
      productId,
      message: 'No longer available. Remove it to continue.',
    };
    return problem;
  }
  if (error.code === ReservationErrorCode.INSUFFICIENT_STOCK) {
    const { details } = error;
    const availableQuantity =
      'availableQuantity' in details && typeof details.availableQuantity === 'number'
        ? details.availableQuantity
        : undefined;
    const message =
      availableQuantity === 0
        ? 'Out of stock now. Remove it to continue.'
        : `Only ${availableQuantity ?? 'a few'} left. Reduce the quantity to continue.`;
    const problem: LineProblem = { productId, message, availableQuantity };
    return problem;
  }
  return null;
}
