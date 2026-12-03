import { Prisma, type PrismaClient, type Product } from '@/generated/prisma/client';
import type {
  CreateProductData,
  IProductRepository,
  ProductFilter,
  UpdateProductData,
} from '@/interfaces/product/product.repository.interface';

// Prisma's code for "the row to update does not exist".
const RECORD_NOT_FOUND = 'P2025';

export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll({ search, isActive }: ProductFilter): Promise<Product[]> {
    // Undefined conditions are skipped by Prisma, so each filter applies only when given.
    const products = await this.prisma.product.findMany({
      where: {
        isActive,
        name: search ? { contains: search, mode: 'insensitive' } : undefined,
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
    return products;
  }

  async create(data: CreateProductData): Promise<Product> {
    const product = await this.prisma.product.create({ data });
    return product;
  }

  async update(id: string, data: UpdateProductData): Promise<Product | null> {
    try {
      // One statement: no gap between "does it exist?" and the write.
      const product = await this.prisma.product.update({ where: { id }, data });
      return product;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === RECORD_NOT_FOUND
      ) {
        return null;
      }
      throw error;
    }
  }
}
