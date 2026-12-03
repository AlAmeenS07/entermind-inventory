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

// Prisma's code for "the row to update does not exist".
const RECORD_NOT_FOUND = 'P2025';

// Prisma turns `contains` into SQL LIKE without escaping, where % means "anything" and _ means
// "any one character". Escaping them makes a search for "100%" match the text "100%" only.
function escapeLikePattern(text: string): string {
  const escaped = text.replace(/[\\%_]/g, '\\$&');
  return escaped;
}

export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPage({ search, isActive, skip, take }: ProductFilter): Promise<ProductPage> {
    // Undefined conditions are skipped by Prisma, so each filter applies only when given.
    const where: Prisma.ProductWhereInput = {
      isActive,
      name: search ? { contains: escapeLikePattern(search), mode: 'insensitive' } : undefined,
    };
    // One transaction: the page and the total are read from the same snapshot.
    const [products, total] = await this.prisma.$transaction([
      // id breaks ties between equal names, so pages never repeat or skip a product.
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

  async adjustStock(id: string, delta: number): Promise<boolean> {
    // Raw SQL: Prisma cannot express "total + delta >= reserved" as one atomic, conditional update.
    // The check and the write happen in one statement while PostgreSQL locks the row, so a
    // reservation made at the same moment can never slip in between them. bigint avoids an
    // integer overflow while checking; updated_at is set by hand because raw SQL skips @updatedAt.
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
    // The availability check is part of the UPDATE itself. If another transaction holds the row,
    // this one waits, then re-checks the condition against the committed values: there is no
    // moment between "is there enough?" and "take it" where another buyer can slip in.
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
    // A cancelled or expired hold: the units go back to available. The database CHECK keeps
    // reserved_quantity from going below 0, so a bug here fails loudly instead of corrupting stock.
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
    // A completed hold: the units leave the warehouse. Both numbers drop, so available stays the
    // same (those units stopped being available when they were reserved).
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
