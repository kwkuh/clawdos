-- AgentMemory: per-user knowledge base entries
CREATE TABLE IF NOT EXISTS "AgentMemory" (
    "id"        TEXT NOT NULL,
    "userId"    TEXT NOT NULL,
    "title"     TEXT NOT NULL,
    "content"   TEXT NOT NULL,
    "tags"      TEXT[] NOT NULL DEFAULT '{}',
    "pinned"    BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentMemory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AgentMemory_userId_idx" ON "AgentMemory"("userId");
ALTER TABLE "AgentMemory" ADD CONSTRAINT "AgentMemory_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ScheduledTask: user-defined cron/scheduled agent tasks
CREATE TABLE IF NOT EXISTS "ScheduledTask" (
    "id"          TEXT NOT NULL,
    "userId"      TEXT NOT NULL,
    "title"       TEXT NOT NULL,
    "prompt"      TEXT NOT NULL,
    "schedule"    TEXT NOT NULL,          -- cron expression or "once"
    "runAt"       TIMESTAMP(3),           -- for one-time tasks
    "enabled"     BOOLEAN NOT NULL DEFAULT true,
    "lastRunAt"   TIMESTAMP(3),
    "lastResult"  TEXT,
    "runCount"    INT NOT NULL DEFAULT 0,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ScheduledTask_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "ScheduledTask_userId_idx" ON "ScheduledTask"("userId");
ALTER TABLE "ScheduledTask" ADD CONSTRAINT "ScheduledTask_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Auto top-up: add columns to User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "autoTopupEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "autoTopupThreshold" DECIMAL(10,4) NOT NULL DEFAULT 2.00;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "autoTopupAmount"    TEXT NOT NULL DEFAULT 'claw';
