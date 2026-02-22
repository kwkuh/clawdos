-- Add channel preference and custom bot token to User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "channel" TEXT NOT NULL DEFAULT 'web';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "telegramBotToken" TEXT;
