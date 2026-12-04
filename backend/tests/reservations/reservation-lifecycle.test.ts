/**
 * Reservation lifecycle tests
 *
 * Each test starts from a product with 10 units and a pending reservation of 3.
 * - Complete sells the units, is safe to retry, and is refused after the deadline (the stock stays
 *   held until the expiry job releases it).
 * - Cancel puts the units back; a completed reservation cannot be cancelled.
 * - Races: complete against cancel has one winner; 10 cancels at once all succeed (each one
 *   cancels or sees it already cancelled) but release the stock once.
 * - Ownership: another customer gets 404, not 403, so they cannot even learn it exists.
 */

import { randomUUID } from 'node:crypto';

import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { disconnectDatabase } from '@/db/prisma.client';

import {
  api,
  countStatuses,
  createAdmin,
  createCustomer,
  createProduct,
  expectStockMatchesPendingHolds,
  makeOverdue,
  reservationAction,
  reserve,
  stockOf,
  type TestProduct,
} from '../helpers/test-api';

let adminToken: string;
let customerToken: string;

beforeAll(async () => {
  adminToken = await createAdmin();
  customerToken = await createCustomer();
});

afterEach(expectStockMatchesPendingHolds);

afterAll(disconnectDatabase);

async function pendingReservation(): Promise<{ product: TestProduct; id: string }> {
  const product = await createProduct(adminToken, 10);
  const response = await reserve(customerToken, [{ productId: product.id, quantity: 3 }]);
  const pending = { product, id: response.body.data.reservation.id as string };
  return pending;
}

describe('POST /reservations/:id/complete', () => {
  it('confirms the reservation and takes the units out of the warehouse', async () => {
    const { product, id } = await pendingReservation();

    const response = await reservationAction(customerToken, id, 'complete');

    expect(response.status).toBe(200);
    expect(response.body.data.reservation.status).toBe('COMPLETED');
    expect(await stockOf(product.id)).toEqual({ total: 7, reserved: 0 });
  });

  it('is safe to retry: a second complete returns it unchanged and takes no more stock', async () => {
    const { product, id } = await pendingReservation();
    await reservationAction(customerToken, id, 'complete').expect(200);

    const retry = await reservationAction(customerToken, id, 'complete');

    expect(retry.status).toBe(200);
    expect(retry.body.data.reservation.status).toBe('COMPLETED');
    expect(await stockOf(product.id)).toEqual({ total: 7, reserved: 0 });
  });

  it('refuses after the 10 minutes, even before the expiry job has run', async () => {
    const { product, id } = await pendingReservation();
    await makeOverdue(id);

    const response = await reservationAction(customerToken, id, 'complete');

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('RESERVATION_EXPIRED');
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 3 });
  });
});

describe('POST /reservations/:id/cancel', () => {
  it('cancels the reservation and puts the units back on sale', async () => {
    const { product, id } = await pendingReservation();

    const response = await reservationAction(customerToken, id, 'cancel');

    expect(response.status).toBe(200);
    expect(response.body.data.reservation).toMatchObject({
      status: 'CANCELLED',
      cancelledBy: 'CUSTOMER',
    });
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 0 });
  });

  it('refuses to cancel a completed reservation', async () => {
    const { product, id } = await pendingReservation();
    await reservationAction(customerToken, id, 'complete').expect(200);

    const response = await reservationAction(customerToken, id, 'cancel');

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('RESERVATION_NOT_PENDING');
    expect(await stockOf(product.id)).toEqual({ total: 7, reserved: 0 });
  });
});

describe('complete and cancel racing', () => {
  it('lets exactly one win and changes the stock once', async () => {
    const { product, id } = await pendingReservation();

    const [complete, cancel] = await Promise.all([
      reservationAction(customerToken, id, 'complete'),
      reservationAction(customerToken, id, 'cancel'),
    ]);

    const statuses = [complete.status, cancel.status].sort();
    expect(statuses).toEqual([200, 409]);
    const stock = await stockOf(product.id);
    if (complete.status === 200) {
      expect(stock).toEqual({ total: 7, reserved: 0 });
    } else {
      expect(stock).toEqual({ total: 10, reserved: 0 });
    }
  });

  it('releases the stock once when 10 cancels arrive together', async () => {
    const { product, id } = await pendingReservation();

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => reservationAction(customerToken, id, 'cancel')),
    );

    expect(countStatuses(responses)).toEqual({ 200: 10 });
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 0 });
  });
});

describe('ownership', () => {
  it("answers 404 for another customer's reservation and changes nothing", async () => {
    const { product, id } = await pendingReservation();
    const stranger = await createCustomer('stranger');

    const read = await api
      .get(`/api/v1/reservations/${id}`)
      .set('Authorization', `Bearer ${stranger}`);
    const complete = await reservationAction(stranger, id, 'complete');
    const cancel = await reservationAction(stranger, id, 'cancel');

    for (const response of [read, complete, cancel]) {
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('RESERVATION_NOT_FOUND');
    }
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 3 });
  });

  it('answers 404 for an id that does not exist', async () => {
    const response = await reservationAction(customerToken, randomUUID(), 'complete');

    expect(response.status).toBe(404);
  });

  it('lists only my own reservations', async () => {
    const { id } = await pendingReservation();
    const stranger = await createCustomer('stranger');
    const product = await createProduct(adminToken, 5);
    await reserve(stranger, [{ productId: product.id, quantity: 1 }]).expect(201);

    const response = await api
      .get('/api/v1/reservations?status=PENDING')
      .set('Authorization', `Bearer ${stranger}`);

    expect(response.status).toBe(200);
    const ids = response.body.data.reservations.map(
      (reservation: { id: string }) => reservation.id,
    );
    expect(ids).toHaveLength(1);
    expect(ids).not.toContain(id);
  });
});
