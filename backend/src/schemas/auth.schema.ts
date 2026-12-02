import { z } from 'zod';

import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';

// Trimmed and lowercased before checking, matching the database rule (email = lower(email)).
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const passwordMaxBytes = (password: string): boolean =>
  Buffer.byteLength(password) <= PASSWORD_MAX_BYTES;

export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH)
    .refine(passwordMaxBytes, `Too long: expected at most ${PASSWORD_MAX_BYTES} bytes`),
});
export type RegisterRequest = z.infer<typeof registerSchema>;

// Login does not repeat the length rules: a wrong password simply fails to match.
export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1)
    .refine(passwordMaxBytes, `Too long: expected at most ${PASSWORD_MAX_BYTES} bytes`),
});
export type LoginRequest = z.infer<typeof loginSchema>;
