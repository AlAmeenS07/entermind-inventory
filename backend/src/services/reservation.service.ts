/**
 * Reservation service
 *
 * Business rules for reserving, completing, cancelling and expiring reservations.
 * Every change runs in one transaction, so it is all or nothing.
 * - create: a retry with a key that already succeeded returns the original and holds nothing
 *   new. The same key with different items is a client bug (409). The reservation row is
 *   inserted first, so a racing retry waits there before it locks any product.
 * - If an item cannot be held, the product is read only to explain why (inactive or not enough
 *   stock); throwing rolls back the whole reservation, including items already held.
 * - Every transaction locks products in the same order (by id), so two requests that share
 *   products queue instead of deadlocking.
 * - complete sells the held units; cancel (customer or admin) makes them available again.
 *   A retry after success returns the same result. If the status change matched nothing, the
 *   reservation already left PENDING or its time is up (still PENDING here means the database
 *   clock already passed the deadline).
 * - Someone else's reservation answers 404 like a missing one, so ids reveal nothing. The owner
 *   never changes, so checking it before the transaction is safe.
 * - expireOverdue (called by the expiry job): expires one locked batch and releases each
 *   product's total once. If any locked row did not change, it rolls back rather than release
 *   stock for a reservation that did not expire.
 */

import { ErrorCode } from '@/constants/error-code.constants';
import {
  EXPIRY_SWEEP_BATCH_SIZE,
  RESERVATION_TTL_MINUTES,
} from '@/constants/reservation.constants';
import type {
  AdminReservationListResponse,
  AdminReservationResponse,
  ReservationListResponse,
  ReservationResponse,
} from '@/dtos/reservation.dto';
import { ConflictError, NotFoundError } from '@/errors/app.error';
import { DuplicateIdempotencyKeyError } from '@/errors/duplicate-idempotency-key.error';
import { CancelledBy, ReservationStatus } from '@/generated/prisma/client';
import type { DbClient, ITransactionManager } from '@/interfaces/db/transaction-manager.interface';
import type { IProductRepository } from '@/interfaces/product/product.repository.interface';
import type {
  IReservationRepository,
  ReservationDetail,
  ReservationLineData,
} from '@/interfaces/reservation/reservation.repository.interface';
import type {
  CreateReservationResult,
  IReservationService,
} from '@/interfaces/reservation/reservation.service.interface';
import { toPaginationResponse } from '@/mappers/pagination.mapper';
import { toAdminReservationResponse, toReservationResponse } from '@/mappers/reservation.mapper';
import type {
  AdminListReservationsQuery,
  CreateReservationRequest,
  ListReservationsQuery,
} from '@/schemas/reservation.schema';

type RequestedItem = CreateReservationRequest['items'][number];

function sortByProductId<T extends { productId: string }>(items: T[]): T[] {
  const sorted = [...items].sort((a, b) => a.productId.localeCompare(b.productId));
  return sorted;
}

function totalsByProduct(
  items: { productId: string; quantity: number }[],
): { productId: string; quantity: number }[] {
  const totals = new Map<string, number>();
  for (const item of items) {
    totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  }
  const sorted = sortByProductId(
    [...totals].map(([productId, quantity]) => ({ productId, quantity })),
  );
  return sorted;
}

function itemsSignature(items: { productId: string; quantity: number }[]): string {
  const signature = items
    .map((item) => `${item.productId}:${item.quantity}`)
    .sort()
    .join(',');
  return signature;
}

export class ReservationService implements IReservationService {
  constructor(
    private readonly transactions: ITransactionManager,
    private readonly productRepository: IProductRepository,
    private readonly reservationRepository: IReservationRepository,
  ) {}

  async create(
    userId: string,
    idempotencyKey: string,
    input: CreateReservationRequest,
  ): Promise<CreateReservationResult> {
    const existing = await this.reservationRepository.findByIdempotencyKey(userId, idempotencyKey);
    if (existing) {
      const replay = this.replay(existing, input);
      return replay;
    }

    try {
      const reservation = await this.transactions.run((tx) =>
        this.reserve(userId, idempotencyKey, input.items, tx),
      );
      const result: CreateReservationResult = {
        reservation: toReservationResponse(reservation),
        replayed: false,
      };
      return result;
    } catch (error) {
      // Lost a race with the same key: our transaction rolled back (nothing held), so return the winner.
      if (!(error instanceof DuplicateIdempotencyKeyError)) {
        throw error;
      }
      const winner = await this.reservationRepository.findByIdempotencyKey(userId, idempotencyKey);
      if (!winner) {
        throw error;
      }
      const replay = this.replay(winner, input);
      return replay;
    }
  }

  async list(
    userId: string,
    { status, page, limit }: ListReservationsQuery,
  ): Promise<ReservationListResponse> {
    const result = await this.reservationRepository.findPage({
      userId,
      status,
      skip: (page - 1) * limit,
      take: limit,
    });
    const response: ReservationListResponse = {
      reservations: result.reservations.map((reservation) => toReservationResponse(reservation)),
      pagination: toPaginationResponse(page, limit, result.total),
    };
    return response;
  }

  async getById(userId: string, id: string): Promise<ReservationResponse> {
    const reservation = await this.findOwned(userId, id);
    const response = toReservationResponse(reservation);
    return response;
  }

  async complete(userId: string, id: string): Promise<ReservationResponse> {
    const reservation = await this.findOwned(userId, id);
    const completed = await this.transactions.run(async (tx) => {
      // Only the request that moves it out of PENDING touches the stock.
      const changed = await this.reservationRepository.markCompleted(id, tx);
      if (!changed) {
        return null;
      }
      for (const item of sortByProductId(reservation.items)) {
        await this.productRepository.consumeStock(item.productId, item.quantity, tx);
      }
      const updated = await this.reservationRepository.findById(id, tx);
      return updated;
    });
    const result = completed ?? (await this.explainUnchanged(id, ReservationStatus.COMPLETED));
    const response = toReservationResponse(result);
    return response;
  }

  async cancel(userId: string, id: string): Promise<ReservationResponse> {
    const reservation = await this.findOwned(userId, id);
    const cancelled = await this.cancelReservation(reservation, CancelledBy.CUSTOMER);
    const response = toReservationResponse(cancelled);
    return response;
  }

  async listForAdmin({
    status,
    search,
    page,
    limit,
  }: AdminListReservationsQuery): Promise<AdminReservationListResponse> {
    const result = await this.reservationRepository.findPage({
      customerSearch: search,
      status,
      skip: (page - 1) * limit,
      take: limit,
    });
    const response: AdminReservationListResponse = {
      reservations: result.reservations.map((reservation) =>
        toAdminReservationResponse(reservation),
      ),
      pagination: toPaginationResponse(page, limit, result.total),
    };
    return response;
  }

  async cancelByAdmin(id: string): Promise<AdminReservationResponse> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation) {
      throw new NotFoundError(ErrorCode.RESERVATION_NOT_FOUND, 'Reservation not found');
    }
    const cancelled = await this.cancelReservation(reservation, CancelledBy.ADMIN);
    const response = toAdminReservationResponse(cancelled);
    return response;
  }

  async expireOverdue(): Promise<number> {
    const expiredCount = await this.transactions.run(async (tx) => {
      const batch = await this.reservationRepository.lockOverdue(EXPIRY_SWEEP_BATCH_SIZE, tx);
      if (batch.reservationIds.length === 0) {
        return 0;
      }
      const expired = await this.reservationRepository.markExpired(batch.reservationIds, tx);
      if (expired !== batch.reservationIds.length) {
        throw new Error(
          `Expected to expire ${batch.reservationIds.length} reservations, expired ${expired}`,
        );
      }
      for (const total of totalsByProduct(batch.items)) {
        await this.productRepository.releaseStock(total.productId, total.quantity, tx);
      }
      return expired;
    });
    return expiredCount;
  }

  private async findOwned(userId: string, id: string): Promise<ReservationDetail> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation || reservation.userId !== userId) {
      throw new NotFoundError(ErrorCode.RESERVATION_NOT_FOUND, 'Reservation not found');
    }
    return reservation;
  }

  private async cancelReservation(
    reservation: ReservationDetail,
    cancelledBy: CancelledBy,
  ): Promise<ReservationDetail> {
    const cancelled = await this.transactions.run(async (tx) => {
      // Only the request that moves it out of PENDING touches the stock.
      const changed = await this.reservationRepository.markCancelled(
        reservation.id,
        cancelledBy,
        tx,
      );
      if (!changed) {
        return null;
      }
      for (const item of sortByProductId(reservation.items)) {
        await this.productRepository.releaseStock(item.productId, item.quantity, tx);
      }
      const updated = await this.reservationRepository.findById(reservation.id, tx);
      return updated;
    });
    const result =
      cancelled ?? (await this.explainUnchanged(reservation.id, ReservationStatus.CANCELLED));
    return result;
  }

  private async explainUnchanged(
    id: string,
    wanted: ReservationStatus,
  ): Promise<ReservationDetail> {
    const current = await this.reservationRepository.findById(id);
    if (!current) {
      throw new NotFoundError(ErrorCode.RESERVATION_NOT_FOUND, 'Reservation not found');
    }
    const { status } = toReservationResponse(current);
    if (status === wanted) {
      return current;
    }
    if (status === ReservationStatus.EXPIRED || status === ReservationStatus.PENDING) {
      throw new ConflictError(ErrorCode.RESERVATION_EXPIRED, 'This reservation has expired');
    }
    throw new ConflictError(
      ErrorCode.RESERVATION_NOT_PENDING,
      `This reservation is already ${status.toLowerCase()}`,
    );
  }

  private async reserve(
    userId: string,
    idempotencyKey: string,
    items: RequestedItem[],
    tx: DbClient,
  ): Promise<ReservationDetail> {
    const reservationId = await this.reservationRepository.createPending(
      { userId, idempotencyKey, ttlMinutes: RESERVATION_TTL_MINUTES },
      tx,
    );

    const lines: ReservationLineData[] = [];
    // Lock products in id order, so two reservations sharing products never deadlock.
    for (const item of sortByProductId(items)) {
      const unitPriceMinor = await this.productRepository.reserveStock(
        item.productId,
        item.quantity,
        tx,
      );
      if (unitPriceMinor === null) {
        throw await this.stockConflict(item, tx);
      }
      lines.push({ ...item, unitPriceMinor });
    }
    await this.reservationRepository.addItems(reservationId, lines, tx);

    const reservation = await this.reservationRepository.findById(reservationId, tx);
    if (!reservation) {
      throw new Error(`Reservation ${reservationId} vanished inside its own transaction`);
    }
    return reservation;
  }

  private async stockConflict(item: RequestedItem, tx: DbClient): Promise<ConflictError> {
    const product = await this.productRepository.findById(item.productId, tx);
    if (!product?.isActive) {
      const unavailable = new ConflictError(
        ErrorCode.PRODUCT_UNAVAILABLE,
        'A product in your cart is no longer available',
        { productId: item.productId },
      );
      return unavailable;
    }

    const availableQuantity = product.totalQuantity - product.reservedQuantity;
    const message =
      availableQuantity === 0
        ? `${product.name} is out of stock`
        : `Only ${availableQuantity} ${product.name} left`;
    const insufficient = new ConflictError(ErrorCode.INSUFFICIENT_STOCK, message, {
      productId: item.productId,
      availableQuantity,
    });
    return insufficient;
  }

  private replay(
    reservation: ReservationDetail,
    input: CreateReservationRequest,
  ): CreateReservationResult {
    if (itemsSignature(reservation.items) !== itemsSignature(input.items)) {
      throw new ConflictError(
        ErrorCode.IDEMPOTENCY_KEY_REUSED,
        'This idempotency key was already used for a different reservation',
      );
    }
    const result: CreateReservationResult = {
      reservation: toReservationResponse(reservation),
      replayed: true,
    };
    return result;
  }
}
