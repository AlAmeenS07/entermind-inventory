/**
 * Auth container
 *
 * Wires the auth feature once: each class receives its dependencies through its constructor.
 * Also builds the authenticate middleware that every protected route uses.
 */

import { env } from '@/config/env.config';
import { AuthController } from '@/controllers/auth.controller';
import { prisma } from '@/db/prisma.client';
import type { IAuthController } from '@/interfaces/auth/auth.controller.interface';
import type { IAuthService } from '@/interfaces/auth/auth.service.interface';
import type { ITokenService } from '@/interfaces/auth/token.service.interface';
import { createAuthenticate } from '@/middlewares/authenticate.middleware';
import { RefreshTokenRepository } from '@/repositories/refresh-token.repository';
import { UserRepository } from '@/repositories/user.repository';
import { AuthService } from '@/services/auth.service';
import { PasswordService } from '@/services/password.service';
import { TokenService } from '@/services/token.service';

const userRepository = new UserRepository(prisma);
const refreshTokenRepository = new RefreshTokenRepository(prisma);
const passwordService = new PasswordService(env.BCRYPT_SALT_ROUNDS);
const tokenService: ITokenService = new TokenService({
  jwtSecret: env.JWT_SECRET,
  accessTokenMinutes: env.JWT_ACCESS_EXPIRES_IN_MINUTES,
  refreshTokenDays: env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
});

export const authService: IAuthService = new AuthService(
  userRepository,
  refreshTokenRepository,
  passwordService,
  tokenService,
);
export const authController: IAuthController = new AuthController(authService);

export const authenticate = createAuthenticate(tokenService);
