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

// Every transaction locks products in the same order (by id). Two reservations sharing products
// then queue one after the other instead of each waiting for the other forever (a deadlock).
function sortByProductId<T extends { productId: string }>(items: T[]): T[] {
  const sorted = [...items].sort((a, b) => a.productId.localeCompare(b.productId));
  return sorted;
}

// One total per product, sorted by id: an expiry run releases each product once, in the same
// lock order as everything else.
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

// "productId:quantity" pairs in a fixed order, so two item lists compare regardless of order.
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
    // A retry of a request that already succeeded: answer with the original, hold nothing new.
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
      // Two copies of the same request ran at once and the other one won. Our transaction was
      // rolled back (no stock held), so return the winner's reservation.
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

  // The sale: the held units leave the warehouse.
  async complete(userId: string, id: string): Promise<ReservationResponse> {
    const reservation = await this.findOwned(userId, id);
    const completed = await this.transactions.run(async (tx) => {
      // Only the request that moves the reservation out of PENDING touches the stock.
      const changed = await this.reservationRepository.markCompleted(id, tx);
      if (!changed) {
        return null;
      }
      // Same product order as reserving, so this never deadlocks with a reservation in progress.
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

  // The customer changed their mind: the held units become available again.
  async cancel(userId: string, id: string): Promise<ReservationResponse> {
    const reservation = await this.findOwned(userId, id);
    const cancelled = await this.cancelReservation(reservation, CancelledBy.CUSTOMER);
    const response = toReservationResponse(cancelled);
    return response;
  }

  // Every customer's reservations, newest first, with whose they are.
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

  // The admin may cancel any customer's PENDING reservation; the same rules as a customer cancel.
  async cancelByAdmin(id: string): Promise<AdminReservationResponse> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation) {
      throw new NotFoundError(ErrorCode.RESERVATION_NOT_FOUND, 'Reservation not found');
    }
    const cancelled = await this.cancelReservation(reservation, CancelledBy.ADMIN);
    const response = toAdminReservationResponse(cancelled);
    return response;
  }

  // Called by the expiry job. Expires one batch of overdue reservations and gives their stock
  // back, all in one transaction. Returns how many were expired.
  async expireOverdue(): Promise<number> {
    const expiredCount = await this.transactions.run(async (tx) => {
      const batch = await this.reservationRepository.lockOverdue(EXPIRY_SWEEP_BATCH_SIZE, tx);
      if (batch.reservationIds.length === 0) {
        return 0;
      }
      const expired = await this.reservationRepository.markExpired(batch.reservationIds, tx);
      // The rows are locked by this transaction, so every one must change. If not, roll back
      // rather than release stock for a reservation that did not expire.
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

  // Someone else's reservation answers 404 like a missing one, so ids of other users' reservations
  // reveal nothing. The owner never changes, so checking it before the transaction is safe.
  private async findOwned(userId: string, id: string): Promise<ReservationDetail> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation || reservation.userId !== userId) {
      throw new NotFoundError(ErrorCode.RESERVATION_NOT_FOUND, 'Reservation not found');
    }
    return reservation;
  }

  // Shared by customer and admin cancel: PENDING → CANCELLED, then the held units are released.
  private async cancelReservation(
    reservation: ReservationDetail,
    cancelledBy: CancelledBy,
  ): Promise<ReservationDetail> {
    const cancelled = await this.transactions.run(async (tx) => {
      // Only the request that moves the reservation out of PENDING touches the stock.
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

  // The status change matched no row: the reservation already left PENDING, or its time is up.
  // Returns the reservation as it is when that is already the wanted result (a safe retry).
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
    // Still PENDING here means the database clock already passed the deadline (the app clock may
    // lag a few milliseconds behind), so it is expired as well.
    if (status === ReservationStatus.EXPIRED || status === ReservationStatus.PENDING) {
      throw new ConflictError(ErrorCode.RESERVATION_EXPIRED, 'This reservation has expired');
    }
    throw new ConflictError(
      ErrorCode.RESERVATION_NOT_PENDING,
      `This reservation is already ${status.toLowerCase()}`,
    );
  }

  // All or nothing: runs inside one transaction, so any thrown error undoes every step.
  private async reserve(
    userId: string,
    idempotencyKey: string,
    items: RequestedItem[],
    tx: DbClient,
  ): Promise<ReservationDetail> {
    // The reservation row first: a racing retry with the same key waits here, before it locks
    // any product.
    const reservationId = await this.reservationRepository.createPending(
      { userId, idempotencyKey, ttlMinutes: RESERVATION_TTL_MINUTES },
      tx,
    );

    const lines: ReservationLineData[] = [];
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

  // Nothing was held for this item; reads the product only to explain why. The caller throws the
  // result, which rolls back the whole reservation, including items already held.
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

  // Same key, same items: the original reservation. Same key, different items: a client bug.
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
