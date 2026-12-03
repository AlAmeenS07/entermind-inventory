import { ErrorCode } from '@/constants/error-code.constants';
import { RESERVATION_TTL_MINUTES } from '@/constants/reservation.constants';
import { ConflictError } from '@/errors/app.error';
import { DuplicateIdempotencyKeyError } from '@/errors/duplicate-idempotency-key.error';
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
import { toReservationResponse } from '@/mappers/reservation.mapper';
import type { CreateReservationRequest } from '@/schemas/reservation.schema';

type RequestedItem = CreateReservationRequest['items'][number];

// Every transaction locks products in the same order (by id). Two reservations sharing products
// then queue one after the other instead of each waiting for the other forever (a deadlock).
function sortByProductId(items: RequestedItem[]): RequestedItem[] {
  const sorted = [...items].sort((a, b) => a.productId.localeCompare(b.productId));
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
