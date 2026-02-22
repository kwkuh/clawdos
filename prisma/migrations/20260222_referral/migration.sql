-- Referral system
CREATE TABLE IF NOT EXISTS "Referral" (
    "id"           TEXT NOT NULL,
    "referrerId"   TEXT NOT NULL,
    "refereeId"    TEXT NOT NULL,
    "code"         TEXT NOT NULL,
    "status"       TEXT NOT NULL DEFAULT 'pending',  -- pending, converted, rewarded
    "rewardAmount" DECIMAL(10,4) NOT NULL DEFAULT 0,
    "convertedAt"  TIMESTAMP(3),
    "rewardedAt"   TIMESTAMP(3),
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Referral_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Referral_referrerId_idx" ON "Referral"("referrerId");
CREATE INDEX IF NOT EXISTS "Referral_refereeId_idx" ON "Referral"("refereeId");
CREATE UNIQUE INDEX IF NOT EXISTS "Referral_refereeId_key" ON "Referral"("refereeId");
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_referrerId_fkey"
    FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_refereeId_fkey"
    FOREIGN KEY ("refereeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add referral code to User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referralCode" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "referredBy"   TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "User_referralCode_key" ON "User"("referralCode") WHERE "referralCode" IS NOT NULL;

-- Seed referral codes for existing users (use first 8 chars of id)
UPDATE "User" SET "referralCode" = UPPER(SUBSTRING("id" FROM 1 FOR 8)) WHERE "referralCode" IS NULL;
