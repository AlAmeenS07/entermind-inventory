/**
 * Product repository
 *
 * All product reads and writes.
 * - Lists read the page and the total in one transaction (the same snapshot) and sort by name
 *   then id, so pages never repeat or skip a product.
 * - update is one statement, so there is no gap between "does it exist?" and the write.
 * Stock changes are raw SQL, because Prisma cannot write a conditional update as one statement.
 * The check and the write happen together while PostgreSQL locks the row, so no other request
 * can slip in between "is there enough?" and "take it":
 * - adjustStock: only if total + delta still covers reserved (checked as bigint, so no overflow).
 * - reserveStock: only if active and available; a blocked update re-checks after the other commits.
 * - releaseStock: reserved goes down; the database CHECK stops it below 0, so a bug fails loudly.
 * - consumeStock: total and reserved both go down, so available stays the same.
 * Raw SQL skips @updatedAt, so updated_at is set by hand.
 */

import { POSTGRES_INT_MAX } from '@/constants/product.constants';
import { Prisma, type PrismaClient, type Product } from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';
import type {
  CreateProductData,
  IProductRepository,
  ProductFilter,
  ProductPage,
  UpdateProductData,
} from '@/interfaces/product/product.repository.interface';
import { escapeLikePattern } from '@/utils/like-pattern.util';

const RECORD_NOT_FOUND = 'P2025';

export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPage({ search, isActive, skip, take }: ProductFilter): Promise<ProductPage> {
    const where: Prisma.ProductWhereInput = {
      isActive,
      name: search ? { contains: escapeLikePattern(search), mode: 'insensitive' } : undefined,
    };
    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take,
      }),
      this.prisma.product.count({ where }),
    ]);
    const page: ProductPage = { products, total };
    return page;
  }

  async findById(id: string, db: DbClient = this.prisma): Promise<Product | null> {
    const product = await db.product.findUnique({ where: { id } });
    return product;
  }

  async create(data: CreateProductData): Promise<Product> {
    const product = await this.prisma.product.create({ data });
    return product;
  }

  async update(id: string, data: UpdateProductData): Promise<Product | null> {
    try {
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

  async adjustStock(id: string, delta: number): Promise<boolean> {
    const updatedRows = await this.prisma.$executeRaw`
      UPDATE products
      SET total_quantity = total_quantity + ${delta}::int, updated_at = now()
      WHERE id = ${id}::uuid
        AND total_quantity::bigint + ${delta}::int >= reserved_quantity
        AND total_quantity::bigint + ${delta}::int <= ${POSTGRES_INT_MAX}`;
    const adjusted = updatedRows === 1;
    return adjusted;
  }

  async reserveStock(
    productId: string,
    quantity: number,
    db: DbClient = this.prisma,
  ): Promise<number | null> {
    const rows = await db.$queryRaw<{ priceMinor: number }[]>`
      UPDATE products
      SET reserved_quantity = reserved_quantity + ${quantity}::int, updated_at = now()
      WHERE id = ${productId}::uuid
        AND is_active
        AND total_quantity - reserved_quantity >= ${quantity}::int
      RETURNING price_minor AS "priceMinor"`;
    const priceMinor = rows[0]?.priceMinor ?? null;
    return priceMinor;
  }

  async releaseStock(
    productId: string,
    quantity: number,
    db: DbClient = this.prisma,
  ): Promise<void> {
    const updatedRows = await db.$executeRaw`
      UPDATE products
      SET reserved_quantity = reserved_quantity - ${quantity}::int, updated_at = now()
      WHERE id = ${productId}::uuid`;
    if (updatedRows !== 1) {
      throw new Error(`Product ${productId} not found while releasing stock`);
    }
  }

  async consumeStock(
    productId: string,
    quantity: number,
    db: DbClient = this.prisma,
  ): Promise<void> {
    const updatedRows = await db.$executeRaw`
      UPDATE products
      SET total_quantity = total_quantity - ${quantity}::int,
        reserved_quantity = reserved_quantity - ${quantity}::int,
        updated_at = now()
      WHERE id = ${productId}::uuid`;
    if (updatedRows !== 1) {
      throw new Error(`Product ${productId} not found while completing a reservation`);
    }
  }
}
