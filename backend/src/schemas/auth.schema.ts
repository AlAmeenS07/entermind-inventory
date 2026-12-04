/**
 * Auth schemas
 *
 * - Emails are trimmed and lowercased before checking, matching the database rule (email = lower(email)).
 * - Login (customer and admin) does not repeat the password length rules: a wrong password
 *   simply fails to match.
 */

import { z } from 'zod';

import { PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(PASSWORD_MIN_LENGTH),
});
export type RegisterRequest = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof loginSchema>;
