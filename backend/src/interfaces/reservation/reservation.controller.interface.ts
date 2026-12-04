/**
 * Reservation controller interface
 *
 * The HTTP handlers for customer and admin reservations.
 */

import type { Request, Response } from 'express';

import type { CreateReservationRequest, ReservationIdParams } from '@/schemas/reservation.schema';

export interface IReservationController {
  create(req: Request<unknown, unknown, CreateReservationRequest>, res: Response): Promise<void>;
  list(req: Request, res: Response): Promise<void>;
  getById(req: Request<ReservationIdParams>, res: Response): Promise<void>;
  complete(req: Request<ReservationIdParams>, res: Response): Promise<void>;
  cancel(req: Request<ReservationIdParams>, res: Response): Promise<void>;
  listForAdmin(req: Request, res: Response): Promise<void>;
  cancelByAdmin(req: Request<ReservationIdParams>, res: Response): Promise<void>;
}
