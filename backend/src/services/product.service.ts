import { ErrorCode } from '@/constants/error-code.constants';
import { POSTGRES_INT_MAX, ProductStatusFilter } from '@/constants/product.constants';
import type {
  AdminProductListResponse,
  AdminProductResponse,
  ProductListResponse,
} from '@/dtos/product.dto';
import { ConflictError, NotFoundError } from '@/errors/app.error';
import type {
  IProductRepository,
  UpdateProductData,
} from '@/interfaces/product/product.repository.interface';
import type { IProductService } from '@/interfaces/product/product.service.interface';
import { toPaginationResponse } from '@/mappers/pagination.mapper';
import { toAdminProductResponse, toProductResponse } from '@/mappers/product.mapper';
import type {
  CreateProductRequest,
  CustomerProductsQuery,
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

  async listForCustomer({
    search,
    page,
    limit,
  }: CustomerProductsQuery): Promise<ProductListResponse> {
    // Customers only ever see active products.
    const result = await this.productRepository.findPage({
      search,
      isActive: true,
      skip: (page - 1) * limit,
      take: limit,
    });
    const response: ProductListResponse = {
      products: result.products.map(toProductResponse),
      pagination: toPaginationResponse(page, limit, result.total),
    };
    return response;
  }

  async listForAdmin({
    search,
    status,
    page,
    limit,
  }: ListProductsQuery): Promise<AdminProductListResponse> {
    const result = await this.productRepository.findPage({
      search,
      isActive: IS_ACTIVE_BY_STATUS[status],
      skip: (page - 1) * limit,
      take: limit,
    });
    const response: AdminProductListResponse = {
      products: result.products.map(toAdminProductResponse),
      pagination: toPaginationResponse(page, limit, result.total),
    };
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

  async adjustStock(id: string, delta: number): Promise<AdminProductResponse> {
    // The repository checks the rules and writes in one atomic statement.
    const adjusted = await this.productRepository.adjustStock(id, delta);
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError(ErrorCode.PRODUCT_NOT_FOUND, 'Product not found');
    }

    if (!adjusted) {
      // Nothing was written; the fresh row only explains why, for a helpful message.
      if (product.totalQuantity + delta > POSTGRES_INT_MAX) {
        throw new ConflictError(
          ErrorCode.STOCK_LIMIT_EXCEEDED,
          `Stock cannot be more than ${POSTGRES_INT_MAX}`,
        );
      }
      throw new ConflictError(
        ErrorCode.STOCK_BELOW_RESERVED,
        `${product.reservedQuantity} units are reserved; stock cannot go below ${product.reservedQuantity}`,
      );
    }

    const response = toAdminProductResponse(product);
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
