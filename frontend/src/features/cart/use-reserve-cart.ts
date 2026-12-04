/**
 * useReserveCart
 *
 * Reserves the whole cart. Every attempt for the same cart sends the same idempotency key, so a
 * retry after a lost answer returns the reservation already made instead of reserving twice.
 * - Success: the cart is cleared and the reservation page opens.
 * - Not enough stock: the stepper is capped at what the server says is left, and the line is marked.
 * - Key reused (the cart changed in another tab): the key is dropped, so the next try is new.
 * - No answer or a server error: sending the same cart again is safe, and the summary says so.
 */

import { useNavigate } from 'react-router';

import { ClientErrorCode } from '@/constants/api.constants';
import { ReservationErrorCode } from '@/constants/reservation.constants';
import { reservationPath } from '@/constants/routes.constants';
import { useCreateReservationMutation } from '@/features/reservations/use-create-reservation-mutation';

import { type LineProblem, lineProblemOf } from './reserve-problem';
import { useCart } from './use-cart';

const HTTP_SERVER_ERROR = 500;

type ReserveCart = {
  reserve: () => void;
  isReserving: boolean;
  lineProblem: LineProblem | null;
  error: string | null;
  canRetry: boolean;
  reset: () => void;
};

export function useReserveCart(): ReserveCart {
  const cart = useCart();
  const navigate = useNavigate();
  const mutation = useCreateReservationMutation();

  const reserve = (): void => {
    const items = cart.items.map(({ productId, quantity }) => ({ productId, quantity }));
    mutation.mutate(
      { items, idempotencyKey: cart.checkoutKey() },
      {
        onSuccess: (reservation) => {
          cart.clear();
          void navigate(reservationPath(reservation.id));
        },
        onError: (failure) => {
          const problem = lineProblemOf(failure);
          if (problem?.availableQuantity !== undefined) {
            cart.setAvailable(problem.productId, problem.availableQuantity);
          }
          if (failure.code === ReservationErrorCode.IDEMPOTENCY_KEY_REUSED) {
            cart.clearCheckoutKey();
          }
        },
      },
    );
  };

  const failure = mutation.error;
  const lineProblem = lineProblemOf(failure);
  const isProblemInCart =
    lineProblem !== null && cart.items.some((item) => item.productId === lineProblem.productId);

  let error: string | null = null;
  if (failure && isProblemInCart) {
    error = 'Fix the item marked above, then reserve again.';
  } else if (failure?.code === ReservationErrorCode.IDEMPOTENCY_KEY_REUSED) {
    error = 'Your cart changed in another tab. Press Reserve again.';
  } else if (failure) {
    error = failure.message;
  }

  const canRetry =
    failure !== null &&
    (failure.code === ClientErrorCode.NETWORK_ERROR || failure.status >= HTTP_SERVER_ERROR);

  return {
    reserve,
    isReserving: mutation.isPending,
    lineProblem: isProblemInCart ? lineProblem : null,
    error,
    canRetry,
    reset: mutation.reset,
  };
}
