import { DuplicateIdempotencyKeyError } from '@/errors/duplicate-idempotency-key.error';
import {
  type CancelledBy,
  Prisma,
  type PrismaClient,
  ReservationStatus,
} from '@/generated/prisma/client';
import type { DbClient } from '@/interfaces/db/transaction-manager.interface';
import type {
  CreatePendingReservationData,
  IReservationRepository,
  OverdueBatch,
  ReservationDetail,
  ReservationFilter,
  ReservationLineData,
  ReservationPage,
} from '@/interfaces/reservation/reservation.repository.interface';
import { escapeLikePattern } from '@/utils/like-pattern.util';

// Prisma's code for "a unique constraint was violated".
const UNIQUE_VIOLATION = 'P2002';

// Lines with their product names, in a stable order.
const DETAIL_INCLUDE = {
  items: {
    include: { product: { select: { name: true } } },
    orderBy: { product: { name: 'asc' } },
  },
  user: { select: { id: true, email: true } },
} satisfies Prisma.ReservationInclude;

// The status filter as the customer sees statuses: PENDING only while time is left, EXPIRED also
// covers PENDING rows past their deadline that the expiry job has not marked yet.
function statusCondition(
  status: ReservationStatus | undefined,
  now: Date,
): Prisma.ReservationWhereInput {
  if (status === ReservationStatus.PENDING) {
    const pending: Prisma.ReservationWhereInput = { status, expiresAt: { gt: now } };
    return pending;
  }
  if (status === ReservationStatus.EXPIRED) {
    const expired: Prisma.ReservationWhereInput = {
      OR: [{ status }, { status: ReservationStatus.PENDING, expiresAt: { lte: now } }],
    };
    return expired;
  }
  const other: Prisma.ReservationWhereInput = { status };
  return other;
}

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

  async findPage({
    userId,
    customerSearch,
    status,
    skip,
    take,
  }: ReservationFilter): Promise<ReservationPage> {
    // Undefined conditions are skipped by Prisma, so each filter applies only when given.
    const where: Prisma.ReservationWhereInput = {
      userId,
      user: customerSearch
        ? { email: { contains: escapeLikePattern(customerSearch), mode: 'insensitive' } }
        : undefined,
      ...statusCondition(status, new Date()),
    };
    // One transaction: the page and the total come from the same snapshot.
    const [reservations, total] = await this.prisma.$transaction([
      // id breaks ties between equal times, so pages never repeat or skip a reservation.
      this.prisma.reservation.findMany({
        where,
        include: DETAIL_INCLUDE,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      this.prisma.reservation.count({ where }),
    ]);
    const page: ReservationPage = { reservations, total };
    return page;
  }

  // Raw SQL so the deadline is checked with the database clock (now()), the same clock that set
  // it. "status = 'PENDING'" makes this the only way out of PENDING: if complete, cancel and
  // expiry race, PostgreSQL runs them one after the other and only the first matches the row.
  async markCompleted(id: string, db: DbClient = this.prisma): Promise<boolean> {
    const updatedRows = await db.$executeRaw`
      UPDATE reservations
      SET status = 'COMPLETED', completed_at = now(), updated_at = now()
      WHERE id = ${id}::uuid AND status = 'PENDING' AND expires_at > now()`;
    const completed = updatedRows === 1;
    return completed;
  }

  async markCancelled(
    id: string,
    cancelledBy: CancelledBy,
    db: DbClient = this.prisma,
  ): Promise<boolean> {
    // Same single exit from PENDING as markCompleted.
    const updatedRows = await db.$executeRaw`
      UPDATE reservations
      SET status = 'CANCELLED', cancelled_at = now(), cancelled_by = ${cancelledBy}::"CancelledBy",
        updated_at = now()
      WHERE id = ${id}::uuid AND status = 'PENDING' AND expires_at > now()`;
    const cancelled = updatedRows === 1;
    return cancelled;
  }

  async lockOverdue(limit: number, db: DbClient): Promise<OverdueBatch> {
    // FOR UPDATE locks the rows until the transaction ends. SKIP LOCKED passes over rows another
    // transaction holds (a complete or cancel in progress, or a second server's expiry run)
    // instead of waiting for them: each run takes only rows nobody else is working on.
    const rows = await db.$queryRaw<{ id: string }[]>`
      SELECT id FROM reservations
      WHERE status = 'PENDING' AND expires_at <= now()
      ORDER BY expires_at
      LIMIT ${limit}::int
      FOR UPDATE SKIP LOCKED`;
    const reservationIds = rows.map((row) => row.id);
    const items =
      reservationIds.length === 0
        ? []
        : await db.reservationItem.findMany({
            where: { reservationId: { in: reservationIds } },
            select: { productId: true, quantity: true },
          });
    const batch: OverdueBatch = { reservationIds, items };
    return batch;
  }

  async markExpired(ids: string[], db: DbClient = this.prisma): Promise<number> {
    // The same single exit from PENDING as markCompleted and markCancelled.
    const updatedRows = await db.$executeRaw`
      UPDATE reservations
      SET status = 'EXPIRED', expired_at = now(), updated_at = now()
      WHERE id = ANY(${ids}::uuid[]) AND status = 'PENDING' AND expires_at <= now()`;
    return updatedRows;
  }
}
