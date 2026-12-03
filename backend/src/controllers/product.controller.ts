import type { Request, Response } from 'express';

import { HttpStatus } from '@/constants/http.constants';
import type { IProductController } from '@/interfaces/product/product.controller.interface';
import type { IProductService } from '@/interfaces/product/product.service.interface';
import type {
  AdjustStockRequest,
  CreateProductRequest,
  ListProductsQuery,
  ProductIdParams,
  UpdateProductRequest,
  UpdateProductStatusRequest,
} from '@/schemas/product.schema';
import { sendSuccess } from '@/utils/response.util';

// Requests reach these handlers already authenticated, authorised and validated (see product.routes.ts).
export class ProductController implements IProductController {
  constructor(private readonly productService: IProductService) {}

  listForAdmin = async (
    req: Request<unknown, unknown, unknown, ListProductsQuery>,
    res: Response,
  ): Promise<void> => {
    const products = await this.productService.listForAdmin(req.query);
    sendSuccess(res, { products });
  };

  create = async (
    req: Request<unknown, unknown, CreateProductRequest>,
    res: Response,
  ): Promise<void> => {
    const product = await this.productService.create(req.body);
    sendSuccess(res, { product }, HttpStatus.CREATED);
  };

  update = async (
    req: Request<ProductIdParams, unknown, UpdateProductRequest>,
    res: Response,
  ): Promise<void> => {
    const product = await this.productService.update(req.params.id, req.body);
    sendSuccess(res, { product });
  };

  updateStatus = async (
    req: Request<ProductIdParams, unknown, UpdateProductStatusRequest>,
    res: Response,
  ): Promise<void> => {
    const product = await this.productService.setActive(req.params.id, req.body.isActive);
    sendSuccess(res, { product });
  };

  adjustStock = async (
    req: Request<ProductIdParams, unknown, AdjustStockRequest>,
    res: Response,
  ): Promise<void> => {
    const product = await this.productService.adjustStock(req.params.id, req.body.delta);
    sendSuccess(res, { product });
  };
}
