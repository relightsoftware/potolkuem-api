-- Apply before deploying the updated API. Existing orders keep NULL.
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "consents" JSONB;
ALTER TABLE "Ticket" ADD COLUMN IF NOT EXISTS "consents" JSONB;
