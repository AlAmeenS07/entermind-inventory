import type { Request, Response } from 'express';

import { HttpStatus } from '@/constants/http.constants';
import { IDEMPOTENCY_KEY_HEADER } from '@/constants/reservation.constants';
import { UnauthorizedError } from '@/errors/app.error';
import type { IReservationController } from '@/interfaces/reservation/reservation.controller.interface';
import type { IReservationService } from '@/interfaces/reservation/reservation.service.interface';
import type {
  CreateReservationHeaders,
  CreateReservationRequest,
} from '@/schemas/reservation.schema';
import { sendSuccess } from '@/utils/response.util';

// Requests reach these handlers already authenticated, authorised and validated
// (see reservation.routes.ts).
export class ReservationController implements IReservationController {
  constructor(private readonly reservationService: IReservationService) {}

  create = async (
    req: Request<unknown, unknown, CreateReservationRequest>,
    res: Response,
  ): Promise<void> => {
    // validate() already checked the header is a UUID; Express still types headers loosely.
    const headers = req.headers as unknown as CreateReservationHeaders;
    // Set by the authenticate middleware, which runs before this route.
    const { user } = res.locals;
    if (!user) {
      throw new UnauthorizedError();
    }
    const { reservation, replayed } = await this.reservationService.create(
      user.id,
      headers[IDEMPOTENCY_KEY_HEADER],
      req.body,
    );
    // 201 for a new reservation, 200 when a retry gets back the one it already created.
    sendSuccess(res, { reservation }, replayed ? HttpStatus.OK : HttpStatus.CREATED);
  };
}
