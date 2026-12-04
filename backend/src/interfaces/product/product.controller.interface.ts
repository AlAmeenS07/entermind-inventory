/**
 * Product controller interface
 *
 * The HTTP handlers for the customer catalogue and the admin product screens.
 */

import type { Request, Response } from 'express';

import type {
  AdjustStockRequest,
  CreateProductRequest,
  ProductIdParams,
  UpdateProductRequest,
  UpdateProductStatusRequest,
} from '@/schemas/product.schema';

export interface IProductController {
  listForCustomer(req: Request, res: Response): Promise<void>;
  listForAdmin(req: Request, res: Response): Promise<void>;
  create(req: Request<unknown, unknown, CreateProductRequest>, res: Response): Promise<void>;
  update(
    req: Request<ProductIdParams, unknown, UpdateProductRequest>,
    res: Response,
  ): Promise<void>;
  updateStatus(
    req: Request<ProductIdParams, unknown, UpdateProductStatusRequest>,
    res: Response,
  ): Promise<void>;
  adjustStock(
    req: Request<ProductIdParams, unknown, AdjustStockRequest>,
    res: Response,
  ): Promise<void>;
}
