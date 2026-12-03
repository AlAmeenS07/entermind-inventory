import type { Request, Response } from 'express';

import type { CreateReservationRequest } from '@/schemas/reservation.schema';

export interface IReservationController {
  create(req: Request<unknown, unknown, CreateReservationRequest>, res: Response): Promise<void>;
}
