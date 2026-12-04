/**
 * Reservation repository
 *
 * All reservation reads and writes.
 * - The deadline is set with the database clock, the same clock every expiry check uses. It is
 *   read back as epoch milliseconds, because the pg adapter drops the time-zone offset of
 *   timestamps from raw queries, and a plain number cannot shift.
 * - createPending: if a retry with the same key is still running, PostgreSQL makes the insert wait,
 *   then fails it with a unique violation (turned into DuplicateIdempotencyKeyError).
 * - Lists read the page and the total in one transaction and sort by time then id. The status
 *   filter matches what the customer sees: EXPIRED also covers overdue PENDING rows.
 * - markCompleted / markCancelled / markExpired are raw SQL with "status = 'PENDING'" and now():
 *   the only way out of PENDING. If complete, cancel and expiry race, PostgreSQL runs them one
 *   after the other and only the first one matches the row.
 */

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

const UNIQUE_VIOLATION = 'P2002';

const DETAIL_INCLUDE = {
  items: {
    include: { product: { select: { name: true } } },
    orderBy: { product: { name: 'asc' } },
  },
  user: { select: { id: true, email: true } },
} satisfies Prisma.ReservationInclude;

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
    const [deadline] = await db.$queryRaw<{ expiresAtMs: number }[]>`
      SELECT extract(epoch FROM now() + make_interval(mins => ${ttlMinutes}::int))::float8 * 1000
        AS "expiresAtMs"`;
    if (!deadline) {
      throw new Error('The database returned no time');
    }
    try {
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
    const where: Prisma.ReservationWhereInput = {
      userId,
      user: customerSearch
        ? { email: { contains: escapeLikePattern(customerSearch), mode: 'insensitive' } }
        : undefined,
      ...statusCondition(status, new Date()),
    };
    const [reservations, total] = await this.prisma.$transaction([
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
    const updatedRows = await db.$executeRaw`
      UPDATE reservations
      SET status = 'CANCELLED', cancelled_at = now(), cancelled_by = ${cancelledBy}::"CancelledBy",
        updated_at = now()
      WHERE id = ${id}::uuid AND status = 'PENDING' AND expires_at > now()`;
    const cancelled = updatedRows === 1;
    return cancelled;
  }

  async lockOverdue(limit: number, db: DbClient): Promise<OverdueBatch> {
    // FOR UPDATE SKIP LOCKED: overlapping expiry runs each take different rows, never the same.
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
    const updatedRows = await db.$executeRaw`
      UPDATE reservations
      SET status = 'EXPIRED', expired_at = now(), updated_at = now()
      WHERE id = ANY(${ids}::uuid[]) AND status = 'PENDING' AND expires_at <= now()`;
    return updatedRows;
  }
}
