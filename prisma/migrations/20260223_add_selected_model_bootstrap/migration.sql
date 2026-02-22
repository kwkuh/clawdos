-- Migration: add selectedModel field to User
-- Also creates bootstrap-friendly null safe defaults

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "selectedModel" TEXT NOT NULL DEFAULT 'auto';
