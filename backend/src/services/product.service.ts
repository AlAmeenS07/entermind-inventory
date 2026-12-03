import { ErrorCode } from '@/constants/error-code.constants';
import { ProductStatusFilter } from '@/constants/product.constants';
import type { AdminProductResponse } from '@/dtos/product.dto';
import { NotFoundError } from '@/errors/app.error';
import type {
  IProductRepository,
  UpdateProductData,
} from '@/interfaces/product/product.repository.interface';
import type { IProductService } from '@/interfaces/product/product.service.interface';
import { toAdminProductResponse } from '@/mappers/product.mapper';
import type {
  CreateProductRequest,
  ListProductsQuery,
  UpdateProductRequest,
} from '@/schemas/product.schema';

// The API's status words → the database flag. ALL means "do not filter".
const IS_ACTIVE_BY_STATUS: Record<ProductStatusFilter, boolean | undefined> = {
  [ProductStatusFilter.ALL]: undefined,
  [ProductStatusFilter.ACTIVE]: true,
  [ProductStatusFilter.INACTIVE]: false,
};

export class ProductService implements IProductService {
  constructor(private readonly productRepository: IProductRepository) {}

  async listForAdmin({ search, status }: ListProductsQuery): Promise<AdminProductResponse[]> {
    const products = await this.productRepository.findAll({
      search,
      isActive: IS_ACTIVE_BY_STATUS[status],
    });
    const response = products.map(toAdminProductResponse);
    return response;
  }

  async create(input: CreateProductRequest): Promise<AdminProductResponse> {
    const product = await this.productRepository.create(input);
    const response = toAdminProductResponse(product);
    return response;
  }

  // Price changes never touch existing reservations: each reservation item stores its own
  // unit price at the moment it was reserved.
  async update(id: string, input: UpdateProductRequest): Promise<AdminProductResponse> {
    const response = await this.applyUpdate(id, input);
    return response;
  }

  // Pending reservations of a deactivated product stay valid; only new reservations are blocked.
  async setActive(id: string, isActive: boolean): Promise<AdminProductResponse> {
    const response = await this.applyUpdate(id, { isActive });
    return response;
  }

  private async applyUpdate(id: string, data: UpdateProductData): Promise<AdminProductResponse> {
    const product = await this.productRepository.update(id, data);
    if (!product) {
      throw new NotFoundError(ErrorCode.PRODUCT_NOT_FOUND, 'Product not found');
    }
    const response = toAdminProductResponse(product);
    return response;
  }
}
