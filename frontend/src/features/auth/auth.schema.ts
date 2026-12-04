/**
 * Auth form schemas
 *
 * The same rules as the backend (backend/src/schemas/auth.schema.ts), with user-friendly messages.
 * confirmPassword exists only in the register form, to catch typos; it is never sent to the API.
 */

import { z } from 'zod';

import { PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type RegisterFormValues = z.infer<typeof registerSchema>;
