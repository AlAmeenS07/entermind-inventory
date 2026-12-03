import { DuplicateIdempotencyKeyError } from '@/errors/duplicate-idempotency-key.error';
import { Prisma, type PrismaClient } from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';
import type {
  CreatePendingReservationData,
  IReservationRepository,
  ReservationDetail,
  ReservationLineData,
} from '@/interfaces/reservation/reservation.repository.interface';

// Prisma's code for "a unique constraint was violated".
const UNIQUE_VIOLATION = 'P2002';

// Lines with their product names, in a stable order.
const DETAIL_INCLUDE = {
  items: {
    include: { product: { select: { name: true } } },
    orderBy: { product: { name: 'asc' } },
  },
} satisfies Prisma.ReservationInclude;

export class ReservationRepository implements IReservationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByIdempotencyKey(
    userId: string,
    idempotencyKey: string,
  ): Promise<ReservationDetail | null> {
    const reservation = await this.prisma.reservation.findUnique({
      where: { userId_idempotencyKey: { userId, idempotencyKey } },
      include: DETAIL_INCLUDE,
    });
    return reservation;
  }

  async findById(id: string, db: DbClient = this.prisma): Promise<ReservationDetail | null> {
    const reservation = await db.reservation.findUnique({
      where: { id },
      include: DETAIL_INCLUDE,
    });
    return reservation;
  }

  async createPending(
    { userId, idempotencyKey, ttlMinutes }: CreatePendingReservationData,
    db: DbClient = this.prisma,
  ): Promise<string> {
    // The database clock decides the deadline, the same clock the expiry checks use. It comes
    // back as epoch milliseconds: the pg adapter drops the time-zone offset of timestamps
    // returned by raw queries (22:18+05:30 would arrive as 22:18 UTC), a plain number cannot shift.
    const [deadline] = await db.$queryRaw<{ expiresAtMs: number }[]>`
      SELECT extract(epoch FROM now() + make_interval(mins => ${ttlMinutes}::int))::float8 * 1000
        AS "expiresAtMs"`;
    if (!deadline) {
      throw new Error('The database returned no time');
    }
    try {
      // If a retry with the same key is still running, PostgreSQL makes this insert wait for it,
      // then fails it with a unique violation once the other one commits.
      const reservation = await db.reservation.create({
        data: { userId, idempotencyKey, expiresAt: new Date(deadline.expiresAtMs) },
        select: { id: true },
      });
      return reservation.id;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_VIOLATION
      ) {
        throw new DuplicateIdempotencyKeyError();
      }
      throw error;
    }
  }

  async addItems(
    reservationId: string,
    lines: ReservationLineData[],
    db: DbClient = this.prisma,
  ): Promise<void> {
    await db.reservationItem.createMany({
      data: lines.map((line) => ({ reservationId, ...line })),
    });
  }
}
