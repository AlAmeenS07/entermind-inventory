/**
 * Reservation expiry tests
 *
 * The background job calls expireOverdue() every 30 seconds; these tests call it directly.
 * - Only overdue reservations expire, and their stock is released.
 * - An overdue reservation shows as EXPIRED even before the job runs.
 * - Two runs at the same moment (like two server copies; SKIP LOCKED splits the rows) release once.
 * - A cancel after expiry is refused and releases nothing again.
 */

import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { disconnectDatabase } from '@/db/prisma.client';
import { reservationService } from '@/di/reservation.container';

import {
  api,
  createAdmin,
  createCustomer,
  createProduct,
  expectStockMatchesPendingHolds,
  makeOverdue,
  reservationAction,
  reserve,
  stockOf,
} from '../helpers/test-api';

let adminToken: string;
let customerToken: string;

beforeAll(async () => {
  adminToken = await createAdmin();
  customerToken = await createCustomer();
});

afterEach(expectStockMatchesPendingHolds);

afterAll(disconnectDatabase);

describe('expiry', () => {
  it('releases the stock of overdue reservations and leaves the others alone', async () => {
    const product = await createProduct(adminToken, 10);
    const overdue = await reserve(customerToken, [{ productId: product.id, quantity: 3 }]);
    const fresh = await reserve(customerToken, [{ productId: product.id, quantity: 2 }]);
    await makeOverdue(overdue.body.data.reservation.id);

    await reservationService.expireOverdue();

    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 2 });
    const expired = await api
      .get(`/api/v1/reservations/${overdue.body.data.reservation.id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(expired.body.data.reservation.status).toBe('EXPIRED');
    const pending = await api
      .get(`/api/v1/reservations/${fresh.body.data.reservation.id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(pending.body.data.reservation.status).toBe('PENDING');
  });

  it('shows an overdue reservation as EXPIRED before the job has run', async () => {
    const product = await createProduct(adminToken, 10);
    const created = await reserve(customerToken, [{ productId: product.id, quantity: 1 }]);
    await makeOverdue(created.body.data.reservation.id);

    const response = await api
      .get(`/api/v1/reservations/${created.body.data.reservation.id}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(response.body.data.reservation.status).toBe('EXPIRED');
  });

  it('releases the stock once when two expiry runs overlap', async () => {
    const product = await createProduct(adminToken, 10);
    for (let index = 0; index < 5; index++) {
      const created = await reserve(customerToken, [{ productId: product.id, quantity: 1 }]);
      await makeOverdue(created.body.data.reservation.id);
    }

    await Promise.all([reservationService.expireOverdue(), reservationService.expireOverdue()]);

    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 0 });
  });

  it('a cancel after expiry is refused and does not release the stock again', async () => {
    const product = await createProduct(adminToken, 10);
    const created = await reserve(customerToken, [{ productId: product.id, quantity: 4 }]);
    const id = created.body.data.reservation.id;
    await makeOverdue(id);
    await reservationService.expireOverdue();

    const response = await reservationAction(customerToken, id, 'cancel');

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('RESERVATION_EXPIRED');
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 0 });
  });
});
