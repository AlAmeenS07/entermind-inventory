import { POSTGRES_INT_MAX } from '@/constants/product.constants';
import { Prisma, type PrismaClient, type Product } from '@/generated/prisma/client';
import type {
  ActiveProductFilter,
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

  async findActive({ search, skip, take }: ActiveProductFilter): Promise<ProductPage> {
    const where: Prisma.ProductWhereInput = {
      isActive: true,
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

  async findAll({ search, isActive }: ProductFilter): Promise<Product[]> {
    // Undefined conditions are skipped by Prisma, so each filter applies only when given.
    const products = await this.prisma.product.findMany({
      where: {
        isActive,
        name: search ? { contains: escapeLikePattern(search), mode: 'insensitive' } : undefined,
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
    return products;
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.prisma.product.findUnique({ where: { id } });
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
}
