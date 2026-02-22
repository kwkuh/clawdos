-- Migration: add Referral model and referralCode to User

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referralCode" TEXT UNIQUE;

CREATE TABLE IF NOT EXISTS "Referral" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid()::text,
  "referrerId"   TEXT         NOT NULL,
  "refereeId"    TEXT         NOT NULL,
  "status"       TEXT         NOT NULL DEFAULT 'pending',
  "rewardAmount" DECIMAL(10,4) NOT NULL DEFAULT 0,
  "convertedAt"  TIMESTAMP(3),
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "Referral_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Referral_referrerId_refereeId_key" UNIQUE ("referrerId", "refereeId")
);

CREATE INDEX IF NOT EXISTS "Referral_referrerId_idx" ON "Referral"("referrerId");
CREATE INDEX IF NOT EXISTS "Referral_status_idx" ON "Referral"("status");

ALTER TABLE "Referral" 
  ADD CONSTRAINT IF NOT EXISTS "Referral_referrerId_fkey" 
    FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE CASCADE,
  ADD CONSTRAINT IF NOT EXISTS "Referral_refereeId_fkey" 
    FOREIGN KEY ("refereeId") REFERENCES "User"("id") ON DELETE CASCADE;
