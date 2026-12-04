/**
 * Reservation controller
 *
 * HTTP handlers for customer and admin reservations.
 * Requests arrive already authenticated, authorised and validated (see reservation.routes.ts),
 * so the signed-in user is always in res.locals.
 * - create answers 201 for a new reservation, and 200 when a retry gets back the one it already made.
 * - validate() has already checked the headers and query; Express still types them loosely, so
 *   the parsed types are stated here.
 */

import type { Request, Response } from 'express';

import { HttpStatus } from '@/constants/http.constants';
import { IDEMPOTENCY_KEY_HEADER } from '@/constants/reservation.constants';
import { UnauthorizedError } from '@/errors/app.error';
import type { IReservationController } from '@/interfaces/reservation/reservation.controller.interface';
import type { IReservationService } from '@/interfaces/reservation/reservation.service.interface';
import type {
  AdminListReservationsQuery,
  CreateReservationHeaders,
  CreateReservationRequest,
  ListReservationsQuery,
  ReservationIdParams,
} from '@/schemas/reservation.schema';
import { sendSuccess } from '@/utils/response.util';

function currentUserId(res: Response): string {
  const { user } = res.locals;
  if (!user) {
    throw new UnauthorizedError();
  }
  const userId = user.id;
  return userId;
}

export class ReservationController implements IReservationController {
  constructor(private readonly reservationService: IReservationService) {}

  create = async (
    req: Request<unknown, unknown, CreateReservationRequest>,
    res: Response,
  ): Promise<void> => {
    const headers = req.headers as unknown as CreateReservationHeaders;
    const userId = currentUserId(res);
    const { reservation, replayed } = await this.reservationService.create(
      userId,
      headers[IDEMPOTENCY_KEY_HEADER],
      req.body,
    );
    sendSuccess(res, { reservation }, replayed ? HttpStatus.OK : HttpStatus.CREATED);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as ListReservationsQuery;
    const reservationList = await this.reservationService.list(currentUserId(res), query);
    sendSuccess(res, reservationList);
  };

  getById = async (req: Request<ReservationIdParams>, res: Response): Promise<void> => {
    const reservation = await this.reservationService.getById(currentUserId(res), req.params.id);
    sendSuccess(res, { reservation });
  };

  complete = async (req: Request<ReservationIdParams>, res: Response): Promise<void> => {
    const reservation = await this.reservationService.complete(currentUserId(res), req.params.id);
    sendSuccess(res, { reservation });
  };

  cancel = async (req: Request<ReservationIdParams>, res: Response): Promise<void> => {
    const reservation = await this.reservationService.cancel(currentUserId(res), req.params.id);
    sendSuccess(res, { reservation });
  };

  listForAdmin = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as AdminListReservationsQuery;
    const reservationList = await this.reservationService.listForAdmin(query);
    sendSuccess(res, reservationList);
  };

  cancelByAdmin = async (req: Request<ReservationIdParams>, res: Response): Promise<void> => {
    const reservation = await this.reservationService.cancelByAdmin(req.params.id);
    sendSuccess(res, { reservation });
  };
}
