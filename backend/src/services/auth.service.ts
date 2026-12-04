/**
 * Auth service
 *
 * - Public sign-up always creates customers; admins come only from the seed.
 * - Each login endpoint passes the only role it accepts. Every failure (unknown email, wrong
 *   password, wrong role) gets the same message, so attackers cannot discover which emails
 *   are registered or which accounts are admins.
 * - Refresh issues only a new access token; the refresh token stays the same until it expires
 *   or the user logs out.
 */

import { ErrorCode } from '@/constants/error-code.constants';
import type { AuthResponse, UserResponse } from '@/dtos/auth.dto';
import { ConflictError, UnauthorizedError } from '@/errors/app.error';
import { Role, type User } from '@/generated/prisma/client';
import type { AuthSession, IAuthService } from '@/interfaces/auth/auth.service.interface';
import type { IPasswordService } from '@/interfaces/auth/password.service.interface';
import type { IRefreshTokenRepository } from '@/interfaces/auth/refresh-token.repository.interface';
import type { ITokenService } from '@/interfaces/auth/token.service.interface';
import type { IUserRepository } from '@/interfaces/user/user.repository.interface';
import { toUserResponse } from '@/mappers/user.mapper';
import type { LoginRequest, RegisterRequest } from '@/schemas/auth.schema';

export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService,
  ) {}

  async register({ email, password }: RegisterRequest): Promise<AuthSession> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictError(ErrorCode.EMAIL_TAKEN, 'An account with this email already exists');
    }

    const passwordHash = await this.passwordService.hash(password);
    const user = await this.userRepository.create({ email, passwordHash, role: Role.CUSTOMER });
    return this.startSession(user);
  }

  async login({ email, password }: LoginRequest, role: Role): Promise<AuthSession> {
    const user = await this.userRepository.findByEmail(email);
    const passwordMatches = user
      ? await this.passwordService.verify(password, user.passwordHash)
      : false;

    if (!user || !passwordMatches || user.role !== role) {
      throw new UnauthorizedError(ErrorCode.INVALID_CREDENTIALS, 'Invalid email or password');
    }
    return this.startSession(user);
  }

  async refresh(refreshToken: string | undefined): Promise<AuthResponse> {
    if (!refreshToken) {
      throw new UnauthorizedError();
    }
    const tokenHash = this.tokenService.hashRefreshToken(refreshToken);
    const stored = await this.refreshTokenRepository.findByHash(tokenHash);
    if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
      throw new UnauthorizedError();
    }

    const user = await this.userRepository.findById(stored.userId);
    if (!user) {
      throw new UnauthorizedError();
    }
    return this.toAuthResponse(user);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }
    const stored = await this.refreshTokenRepository.findByHash(
      this.tokenService.hashRefreshToken(refreshToken),
    );
    if (stored) {
      await this.refreshTokenRepository.revoke(stored.id);
    }
  }

  async getCurrentUser(userId: string): Promise<UserResponse> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError();
    }
    return toUserResponse(user);
  }

  private async startSession(user: User): Promise<AuthSession> {
    const refreshToken = this.tokenService.createRefreshToken();
    await this.refreshTokenRepository.create({
      userId: user.id,
      tokenHash: refreshToken.tokenHash,
      expiresAt: refreshToken.expiresAt,
    });

    return {
      response: this.toAuthResponse(user),
      refreshToken: { token: refreshToken.token, expiresAt: refreshToken.expiresAt },
    };
  }

  private toAuthResponse(user: User): AuthResponse {
    return {
      user: toUserResponse(user),
      accessToken: this.tokenService.signAccessToken({ userId: user.id, role: user.role }),
    };
  }
}
