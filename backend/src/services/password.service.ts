/**
 * Password service
 *
 * Wraps bcrypt, so the rest of the code depends on IPasswordService, not on the library.
 */

import { compare, hash } from 'bcryptjs';

import type { IPasswordService } from '@/interfaces/auth/password.service.interface';

export class PasswordService implements IPasswordService {
  constructor(private readonly saltRounds: number) {}

  hash(password: string): Promise<string> {
    return hash(password, this.saltRounds);
  }

  verify(password: string, passwordHash: string): Promise<boolean> {
    return compare(password, passwordHash);
  }
}
