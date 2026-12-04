/**
 * Auth controller interface
 *
 * The HTTP handlers of the auth feature.
 */

import type { Request, Response } from 'express';

import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';

export interface IAuthController {
  register(req: Request<unknown, unknown, RegisterRequest>, res: Response): Promise<void>;
  login(req: Request<unknown, unknown, LoginRequest>, res: Response): Promise<void>;
  adminLogin(req: Request<unknown, unknown, LoginRequest>, res: Response): Promise<void>;
  refresh(req: Request, res: Response): Promise<void>;
  logout(req: Request, res: Response): Promise<void>;
  me(req: Request, res: Response): Promise<void>;
}
