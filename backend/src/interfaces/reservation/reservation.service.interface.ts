import type { ReservationResponse } from '@/dtos/reservation.dto';
import type { CreateReservationRequest } from '@/schemas/reservation.schema';

export type CreateReservationResult = {
  reservation: ReservationResponse;
  // True when this key was already used: the original reservation is returned, nothing new held.
  replayed: boolean;
};

export interface IReservationService {
  // Holds stock for every item, all or nothing. Safe to retry with the same idempotency key.
  create(
    userId: string,
    idempotencyKey: string,
    input: CreateReservationRequest,
  ): Promise<CreateReservationResult>;
}
