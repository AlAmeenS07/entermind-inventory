/**
 * Product routes
 *
 * - Customer catalogue: any signed-in user (401 without a valid token).
 * - Admin routes: a valid token (401) and the ADMIN role (403) for every route.
 */

import { Router } from 'express';

import { authenticate } from '@/di/auth.container';
import { productController } from '@/di/product.container';
import { Role } from '@/generated/prisma/client';
import { authorize } from '@/middlewares/authorize.middleware';
import { validate } from '@/middlewares/validate.middleware';
import {
  adjustStockSchema,
  createProductSchema,
  customerProductsQuerySchema,
  listProductsQuerySchema,
  productIdParamsSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from '@/schemas/product.schema';

export const productRoutes = Router();

productRoutes.get(
  '/',
  authenticate,
  validate({ query: customerProductsQuerySchema }),
  productController.listForCustomer,
);

export const adminProductRoutes = Router();

adminProductRoutes.use(authenticate, authorize(Role.ADMIN));

adminProductRoutes.get(
  '/',
  validate({ query: listProductsQuerySchema }),
  productController.listForAdmin,
);
adminProductRoutes.post('/', validate({ body: createProductSchema }), productController.create);
adminProductRoutes.patch(
  '/:id',
  validate({ params: productIdParamsSchema, body: updateProductSchema }),
  productController.update,
);
adminProductRoutes.patch(
  '/:id/status',
  validate({ params: productIdParamsSchema, body: updateProductStatusSchema }),
  productController.updateStatus,
);
adminProductRoutes.patch(
  '/:id/stock',
  validate({ params: productIdParamsSchema, body: adjustStockSchema }),
  productController.adjustStock,
);
