import type { CookieOptions, Request, Response } from 'express';

import { env } from '@/config/env.config';
import { REFRESH_TOKEN_COOKIE_PATH } from '@/constants/auth.constants';
import { HttpStatus } from '@/constants/http.constants';
import { UnauthorizedError } from '@/errors/app.error';
import { Role } from '@/generated/prisma/client';
import type { IAuthController } from '@/interfaces/auth/auth.controller.interface';
import type { AuthSession, IAuthService } from '@/interfaces/auth/auth.service.interface';
import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';
import { sendSuccess } from '@/utils/response.util';

// httpOnly: JavaScript cannot read it (safe from XSS). SameSite=Strict: other sites cannot make
// the browser send it (safe from CSRF). Secure: HTTPS only, in production.
const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.NODE_ENV === 'production',
  path: REFRESH_TOKEN_COOKIE_PATH,
};

export class AuthController implements IAuthController {
  constructor(private readonly authService: IAuthService) {}

  // Arrow properties, not methods: Express calls them as plain functions, and this keeps `this` bound.
  register = async (
    req: Request<unknown, unknown, RegisterRequest>,
    res: Response,
  ): Promise<void> => {
    const session = await this.authService.register(req.body);
    this.sendSession(res, session, HttpStatus.CREATED);
  };

  login = async (req: Request<unknown, unknown, LoginRequest>, res: Response): Promise<void> => {
    const session = await this.authService.login(req.body, Role.CUSTOMER);
    this.sendSession(res, session, HttpStatus.OK);
  };

  adminLogin = async (
    req: Request<unknown, unknown, LoginRequest>,
    res: Response,
  ): Promise<void> => {
    const session = await this.authService.login(req.body, Role.ADMIN);
    this.sendSession(res, session, HttpStatus.OK);
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    // The cookie is not touched: only a new access token is returned.
    sendSuccess(res, await this.authService.refresh(this.readRefreshToken(req)));
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    await this.authService.logout(this.readRefreshToken(req));
    res.clearCookie(env.REFRESH_TOKEN_COOKIE_NAME, refreshCookieOptions);
    sendSuccess(res, null);
  };

  me = async (_req: Request, res: Response): Promise<void> => {
    // Set by the authenticate middleware, which runs before this route.
    const { user } = res.locals;
    if (!user) {
      throw new UnauthorizedError();
    }
    sendSuccess(res, { user: await this.authService.getCurrentUser(user.id) });
  };

  private readRefreshToken(req: Request): string | undefined {
    const token: unknown = req.cookies?.[env.REFRESH_TOKEN_COOKIE_NAME];
    return typeof token === 'string' ? token : undefined;
  }

  private sendSession(res: Response, session: AuthSession, statusCode: HttpStatus): void {
    res.cookie(env.REFRESH_TOKEN_COOKIE_NAME, session.refreshToken.token, {
      ...refreshCookieOptions,
      expires: session.refreshToken.expiresAt,
    });
    sendSuccess(res, session.response, statusCode);
  }
}
