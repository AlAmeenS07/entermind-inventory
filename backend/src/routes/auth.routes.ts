/**
 * Auth routes
 *
 * Register, login, admin login, refresh, logout and me. Refresh and logout use the httpOnly
 * refresh cookie, so they still work after the access token has expired.
 */

import { Router } from 'express';

import { authController, authenticate } from '@/di/auth.container';
import { validate } from '@/middlewares/validate.middleware';
import { loginSchema, registerSchema } from '@/schemas/auth.schema';

export const authRoutes = Router();

authRoutes.post('/register', validate({ body: registerSchema }), authController.register);
authRoutes.post('/login', validate({ body: loginSchema }), authController.login);
authRoutes.post('/admin/login', validate({ body: loginSchema }), authController.adminLogin);
authRoutes.post('/refresh', authController.refresh);
authRoutes.post('/logout', authController.logout);
authRoutes.get('/me', authenticate, authController.me);
