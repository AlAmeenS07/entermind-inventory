/**
 * Admin stock tests
 *
 * An admin can never lower stock below what customers hold, and concurrent stock changes
 * all apply on top of each other (none is lost).
 */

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

let adminToken: string;
let customerToken: string;

beforeAll(async () => {
  adminToken = await createAdmin();
  customerToken = await createCustomer();
});

afterEach(expectStockMatchesPendingHolds);

afterAll(disconnectDatabase);

function adjustStock(productId: string, delta: number) {
  return api
    .patch(`/api/v1/admin/products/${productId}/stock`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ delta });
}

describe('PATCH /admin/products/:id/stock', () => {
  it('refuses to lower stock below the units customers hold', async () => {
    const product = await createProduct(adminToken, 10);
    await reserve(customerToken, [{ productId: product.id, quantity: 6 }]).expect(201);

    const tooLow = await adjustStock(product.id, -5);
    const justEnough = await adjustStock(product.id, -4);

    expect(tooLow.status).toBe(409);
    expect(tooLow.body.error.code).toBe('STOCK_BELOW_RESERVED');
    expect(justEnough.status).toBe(200);
    expect(await stockOf(product.id)).toEqual({ total: 6, reserved: 6 });
  });

  it('applies concurrent changes on top of each other, losing none', async () => {
    const product = await createProduct(adminToken, 10);

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => adjustStock(product.id, 5)),
    );

    expect(countStatuses(responses)).toEqual({ 200: 10 });
    expect(await stockOf(product.id)).toEqual({ total: 60, reserved: 0 });
  });
});
