/**
 * Create reservation tests
 *
 * - Reserving holds stock (total stays, reserved goes up), locks the price and sets a
 *   10-minute deadline.
 * - Never oversells under a race, is all or nothing, does not deadlock, and refuses inactive products.
 * - Idempotency: retries (one after another or at the same moment) return the same reservation
 *   and hold stock once; the same key with other items is refused; keys are per customer.
 * After every test, no unit is held twice or lost.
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
  reserve,
  stockOf,
} from '../helpers/test-api';

const TEN_MINUTES_MS = 10 * 60 * 1000;
const CLOCK_TOLERANCE_MS = 5_000;

let adminToken: string;
let customerToken: string;

beforeAll(async () => {
  adminToken = await createAdmin();
  customerToken = await createCustomer();
});

afterEach(expectStockMatchesPendingHolds);

afterAll(disconnectDatabase);

describe('POST /reservations', () => {
  it('holds the stock, locks the price and sets a 10-minute deadline', async () => {
    const product = await createProduct(adminToken, 10, 25_000);

    const response = await reserve(customerToken, [{ productId: product.id, quantity: 3 }]);

    expect(response.status).toBe(201);
    const { reservation } = response.body.data;
    expect(reservation.status).toBe('PENDING');
    expect(reservation.items).toEqual([
      expect.objectContaining({ productId: product.id, quantity: 3, unitPriceMinor: 25_000 }),
    ]);
    expect(reservation.totalMinor).toBe(75_000);
    const msLeft = new Date(reservation.expiresAt).getTime() - Date.now();
    expect(Math.abs(msLeft - TEN_MINUTES_MS)).toBeLessThan(CLOCK_TOLERANCE_MS);
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 3 });
  });

  it('never oversells: 20 customers racing for the last 5 units get exactly 5 holds', async () => {
    const product = await createProduct(adminToken, 5);
    const buyers = await Promise.all(Array.from({ length: 20 }, () => createCustomer('racer')));

    const responses = await Promise.all(
      buyers.map((token) => reserve(token, [{ productId: product.id, quantity: 1 }])),
    );

    expect(countStatuses(responses)).toEqual({ 201: 5, 409: 15 });
    const refused = responses.find((response) => response.status === 409);
    expect(refused?.body.error.code).toBe('INSUFFICIENT_STOCK');
    expect(await stockOf(product.id)).toEqual({ total: 5, reserved: 5 });
  });

  it('is all or nothing: one short line holds none of the others', async () => {
    const plenty = await createProduct(adminToken, 10);
    const scarce = await createProduct(adminToken, 1);

    const response = await reserve(customerToken, [
      { productId: plenty.id, quantity: 2 },
      { productId: scarce.id, quantity: 2 },
    ]);

    expect(response.status).toBe(409);
    expect(response.body.error).toMatchObject({
      code: 'INSUFFICIENT_STOCK',
      details: { productId: scarce.id, availableQuantity: 1 },
    });
    expect(await stockOf(plenty.id)).toEqual({ total: 10, reserved: 0 });
    expect(await stockOf(scarce.id)).toEqual({ total: 1, reserved: 0 });
  });

  it('does not deadlock when reservations lock the same products in opposite orders', async () => {
    const first = await createProduct(adminToken, 100);
    const second = await createProduct(adminToken, 100);

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        reserve(
          customerToken,
          index % 2 === 0
            ? [
                { productId: first.id, quantity: 1 },
                { productId: second.id, quantity: 1 },
              ]
            : [
                { productId: second.id, quantity: 1 },
                { productId: first.id, quantity: 1 },
              ],
        ),
      ),
    );

    expect(countStatuses(responses)).toEqual({ 201: 20 });
    expect(await stockOf(first.id)).toEqual({ total: 100, reserved: 20 });
    expect(await stockOf(second.id)).toEqual({ total: 100, reserved: 20 });
  });

  it('refuses an inactive product without holding anything', async () => {
    const product = await createProduct(adminToken, 5);
    await api
      .patch(`/api/v1/admin/products/${product.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    const response = await reserve(customerToken, [{ productId: product.id, quantity: 1 }]);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('PRODUCT_UNAVAILABLE');
    expect(await stockOf(product.id)).toEqual({ total: 5, reserved: 0 });
  });
});

describe('POST /reservations idempotency', () => {
  it('returns the original reservation when a request is retried with the same key', async () => {
    const product = await createProduct(adminToken, 10);
    const key = randomUUID();
    const items = [{ productId: product.id, quantity: 2 }];

    const first = await reserve(customerToken, items, key);
    const retry = await reserve(customerToken, items, key);

    expect(first.status).toBe(201);
    expect(retry.status).toBe(200);
    expect(retry.body.data.reservation.id).toBe(first.body.data.reservation.id);
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 2 });
  });

  it('holds stock once when 10 copies of the same request arrive at the same time', async () => {
    const product = await createProduct(adminToken, 10);
    const key = randomUUID();
    const items = [{ productId: product.id, quantity: 2 }];

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => reserve(customerToken, items, key)),
    );

    expect(countStatuses(responses)).toEqual({ 200: 9, 201: 1 });
    const ids = new Set(responses.map((response) => response.body.data.reservation.id));
    expect(ids.size).toBe(1);
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 2 });
  });

  it('refuses the same key with different items', async () => {
    const product = await createProduct(adminToken, 10);
    const key = randomUUID();
    await reserve(customerToken, [{ productId: product.id, quantity: 1 }], key).expect(201);

    const response = await reserve(customerToken, [{ productId: product.id, quantity: 3 }], key);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 1 });
  });

  it('treats keys per customer: two customers may use the same key', async () => {
    const product = await createProduct(adminToken, 10);
    const otherCustomer = await createCustomer();
    const key = randomUUID();
    const items = [{ productId: product.id, quantity: 1 }];

    const mine = await reserve(customerToken, items, key);
    const theirs = await reserve(otherCustomer, items, key);

    expect(mine.status).toBe(201);
    expect(theirs.status).toBe(201);
    expect(theirs.body.data.reservation.id).not.toBe(mine.body.data.reservation.id);
  });

  it('requires an Idempotency-Key header', async () => {
    const product = await createProduct(adminToken, 10);

    const response = await api
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ items: [{ productId: product.id, quantity: 1 }] });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_FAILED');
  });
});
