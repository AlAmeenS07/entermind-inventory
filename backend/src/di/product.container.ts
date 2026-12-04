/**
 * Product container
 *
 * Wires the product feature once: each class receives its dependencies through its constructor.
 */

import { ProductController } from '@/controllers/product.controller';
import { prisma } from '@/db/prisma.client';
import type { IProductController } from '@/interfaces/product/product.controller.interface';
import type { IProductService } from '@/interfaces/product/product.service.interface';
import { ProductRepository } from '@/repositories/product.repository';
import { ProductService } from '@/services/product.service';

const productRepository = new ProductRepository(prisma);

export const productService: IProductService = new ProductService(productRepository);
export const productController: IProductController = new ProductController(productService);
