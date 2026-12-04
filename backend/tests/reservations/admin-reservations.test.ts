/**
 * Admin reservation tests
 *
 * An admin cancel releases the stock and records who cancelled it. An admin cancel racing a
 * customer complete has exactly one winner. Admin routes are for admins only (403 and 401).
 */

import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { disconnectDatabase } from '@/db/prisma.client';

import {
  api,
  createAdmin,
  createCustomer,
  createProduct,
  expectStockMatchesPendingHolds,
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

function adminCancel(token: string, id: string) {
  return api
    .post(`/api/v1/admin/reservations/${id}/cancel`)
    .set('Authorization', `Bearer ${token}`);
}

describe('admin reservations', () => {
  it("cancels a customer's reservation, releases the stock and records who cancelled", async () => {
    const product = await createProduct(adminToken, 10);
    const created = await reserve(customerToken, [{ productId: product.id, quantity: 4 }]);
    const id = created.body.data.reservation.id;

    const response = await adminCancel(adminToken, id);

    expect(response.status).toBe(200);
    expect(response.body.data.reservation).toMatchObject({
      status: 'CANCELLED',
      cancelledBy: 'ADMIN',
    });
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 0 });
    const customerView = await api
      .get(`/api/v1/reservations/${id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerView.body.data.reservation.cancelledBy).toBe('ADMIN');
  });

  it('admin cancel racing customer complete: one wins, stock changes once', async () => {
    const product = await createProduct(adminToken, 10);
    const created = await reserve(customerToken, [{ productId: product.id, quantity: 4 }]);
    const id = created.body.data.reservation.id;

    const [cancel, complete] = await Promise.all([
      adminCancel(adminToken, id),
      reservationAction(customerToken, id, 'complete'),
    ]);

    expect([cancel.status, complete.status].sort()).toEqual([200, 409]);
    const expected =
      complete.status === 200 ? { total: 6, reserved: 0 } : { total: 10, reserved: 0 };
    expect(await stockOf(product.id)).toEqual(expected);
  });

  it('keeps the admin routes for admins only', async () => {
    const product = await createProduct(adminToken, 10);
    const created = await reserve(customerToken, [{ productId: product.id, quantity: 1 }]);

    const list = await api
      .get('/api/v1/admin/reservations')
      .set('Authorization', `Bearer ${customerToken}`);
    const cancel = await adminCancel(customerToken, created.body.data.reservation.id);
    const anonymous = await api.get('/api/v1/admin/reservations');

    expect(list.status).toBe(403);
    expect(cancel.status).toBe(403);
    expect(anonymous.status).toBe(401);
    expect(await stockOf(product.id)).toEqual({ total: 10, reserved: 1 });
  });
});
