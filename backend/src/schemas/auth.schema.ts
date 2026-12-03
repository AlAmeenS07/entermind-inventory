import { z } from 'zod';

import { PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';

// Trimmed and lowercased before checking, matching the database rule (email = lower(email)).
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(PASSWORD_MIN_LENGTH),
});
export type RegisterRequest = z.infer<typeof registerSchema>;

// Login does not repeat the length rules: a wrong password simply fails to match.
// Used by both the customer and the admin login.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof loginSchema>;
