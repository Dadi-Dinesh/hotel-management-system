-- Additive patch for an existing ServeSync schema. Review/apply in staging first.
-- This repository has no Prisma migration baseline. Do NOT use migrate reset.
-- Safe to re-run: every statement is guarded with IF NOT EXISTS.
BEGIN;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT, ADD COLUMN IF NOT EXISTS "requestHash" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Order_restaurantId_sessionId_idempotencyKey_key"
  ON "Order"("restaurantId", "sessionId", "idempotencyKey");
COMMIT;
