import { randomUUID } from 'node:crypto';

import request from 'supertest';
import { expect } from 'vitest';

import { createApp } from '@/app';
import { env } from '@/config/env.config';
import { prisma } from '@/db/prisma.client';
import { Role } from '@/generated/prisma/client';
import { PasswordService } from '@/services/password.service';

// The real app (routes, middlewares, services, SQL) without opening a port.
export const api = request(createApp());

const PASSWORD = 'Password123!';
const API = '/api/v1';

export type TestProduct = { id: string; name: string; priceMinor: number };
export type Line = { productId: string; quantity: number };

// A unique email per call, so tests never collide.
function uniqueEmail(tag: string): string {
  const email = `${tag}-${randomUUID().slice(0, 8)}@example.com`;
  return email;
}

// Registers a customer through the API and returns its access token.
export async function createCustomer(tag = 'customer'): Promise<string> {
  const email = uniqueEmail(tag);
  await api.post(`${API}/auth/register`).send({ email, password: PASSWORD }).expect(201);
  const login = await api.post(`${API}/auth/login`).send({ email, password: PASSWORD }).expect(200);
  const token: string = login.body.data.accessToken;
  return token;
}

// There is no admin sign-up (the seed creates admins), so the test writes one directly.
export async function createAdmin(): Promise<string> {
  const email = uniqueEmail('admin');
  const passwordHash = await new PasswordService(env.BCRYPT_SALT_ROUNDS).hash(PASSWORD);
  await prisma.user.create({ data: { email, passwordHash, role: Role.ADMIN } });
  const login = await api
    .post(`${API}/auth/admin/login`)
    .send({ email, password: PASSWORD })
    .expect(200);
  const token: string = login.body.data.accessToken;
  return token;
}

export async function createProduct(
  adminToken: string,
  totalQuantity: number,
  priceMinor = 10_000,
): Promise<TestProduct> {
  const response = await api
    .post(`${API}/admin/products`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: `Test product ${randomUUID().slice(0, 8)}`, priceMinor, totalQuantity })
    .expect(201);
  const product: TestProduct = response.body.data.product;
  return product;
}

// POST /reservations with an idempotency key (a new one unless given).
export function reserve(token: string, items: Line[], idempotencyKey: string = randomUUID()) {
  return api
    .post(`${API}/reservations`)
    .set('Authorization', `Bearer ${token}`)
    .set('Idempotency-Key', idempotencyKey)
    .send({ items });
}

export function reservationAction(token: string, id: string, action: 'complete' | 'cancel') {
  return api.post(`${API}/reservations/${id}/${action}`).set('Authorization', `Bearer ${token}`);
}

// The stock numbers straight from the database, not through the API under test.
export async function stockOf(productId: string): Promise<{ total: number; reserved: number }> {
  const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  const stock = { total: product.totalQuantity, reserved: product.reservedQuantity };
  return stock;
}

// Moves a reservation's deadline into the past, as if its 10 minutes ran out.
export async function makeOverdue(reservationId: string): Promise<void> {
  await prisma.$executeRaw`
    UPDATE reservations SET expires_at = now() - interval '1 second'
    WHERE id = ${reservationId}::uuid`;
}

// The core invariant: every product's reserved_quantity equals the units held by its PENDING
// reservations. A double hold or a double release anywhere breaks it.
export async function expectStockMatchesPendingHolds(): Promise<void> {
  const mismatches = await prisma.$queryRaw<{ id: string }[]>`
    SELECT p.id FROM products p
    LEFT JOIN (
      SELECT ri.product_id, sum(ri.quantity)::int AS held
      FROM reservation_items ri
      JOIN reservations r ON r.id = ri.reservation_id AND r.status = 'PENDING'
      GROUP BY ri.product_id
    ) holds ON holds.product_id = p.id
    WHERE p.reserved_quantity <> coalesce(holds.held, 0)`;
  expect(mismatches).toEqual([]);
}

// How many responses had each status code, e.g. { 201: 5, 409: 15 }.
export function countStatuses(responses: { status: number }[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const { status } of responses) {
    counts[status] = (counts[status] ?? 0) + 1;
  }
  return counts;
}
