-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "CancelledBy" AS ENUM ('CUSTOMER', 'ADMIN');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "price_minor" INTEGER NOT NULL,
    "total_quantity" INTEGER NOT NULL,
    "reserved_quantity" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "status" "ReservationStatus" NOT NULL DEFAULT 'PENDING',
    "idempotency_key" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "completed_at" TIMESTAMPTZ(3),
    "cancelled_at" TIMESTAMPTZ(3),
    "cancelled_by" "CancelledBy",
    "expired_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservation_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reservation_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price_minor" INTEGER NOT NULL,

    CONSTRAINT "reservation_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "products_is_active_name_idx" ON "products"("is_active", "name");

-- CreateIndex
CREATE INDEX "reservations_user_id_created_at_idx" ON "reservations"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "reservations_status_created_at_idx" ON "reservations"("status", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "reservations_user_id_idempotency_key_key" ON "reservations"("user_id", "idempotency_key");

-- CreateIndex
CREATE INDEX "reservation_items_product_id_idx" ON "reservation_items"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "reservation_items_reservation_id_product_id_key" ON "reservation_items"("reservation_id", "product_id");

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_items" ADD CONSTRAINT "reservation_items_reservation_id_fkey" FOREIGN KEY ("reservation_id") REFERENCES "reservations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation_items" ADD CONSTRAINT "reservation_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Hand-written: rules Prisma cannot express in schema.prisma.
-- The database enforces them, so even an application bug cannot break them.
-- ---------------------------------------------------------------------------

-- Emails are stored lowercase, so the unique index is effectively case-insensitive.
ALTER TABLE "users" ADD CONSTRAINT "users_email_lowercase_check"
    CHECK ("email" = lower("email"));

-- Never reserve more than exists (TASK.md: "never reserve more inventory than is available").
ALTER TABLE "products" ADD CONSTRAINT "products_quantities_check"
    CHECK ("total_quantity" >= 0 AND "reserved_quantity" >= 0 AND "reserved_quantity" <= "total_quantity");

ALTER TABLE "products" ADD CONSTRAINT "products_price_minor_check"
    CHECK ("price_minor" >= 0);

ALTER TABLE "reservation_items" ADD CONSTRAINT "reservation_items_quantity_check"
    CHECK ("quantity" > 0);

ALTER TABLE "reservation_items" ADD CONSTRAINT "reservation_items_unit_price_minor_check"
    CHECK ("unit_price_minor" >= 0);

-- Each status must have exactly its own timestamp(s), e.g. COMPLETED <=> completed_at is set.
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_status_timestamps_check" CHECK (
    ("status" = 'PENDING'
        AND "completed_at" IS NULL AND "cancelled_at" IS NULL AND "cancelled_by" IS NULL AND "expired_at" IS NULL)
    OR ("status" = 'COMPLETED'
        AND "completed_at" IS NOT NULL AND "cancelled_at" IS NULL AND "cancelled_by" IS NULL AND "expired_at" IS NULL)
    OR ("status" = 'CANCELLED'
        AND "cancelled_at" IS NOT NULL AND "cancelled_by" IS NOT NULL AND "completed_at" IS NULL AND "expired_at" IS NULL)
    OR ("status" = 'EXPIRED'
        AND "expired_at" IS NOT NULL AND "completed_at" IS NULL AND "cancelled_at" IS NULL AND "cancelled_by" IS NULL)
);

-- Partial index: the expiry job only ever looks for PENDING reservations past expires_at.
CREATE INDEX "reservations_pending_expires_at_idx" ON "reservations"("expires_at") WHERE "status" = 'PENDING';
