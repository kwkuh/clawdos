-- CreateTable AdminUser
CREATE TABLE IF NOT EXISTS "AdminUser" (
    "id"          TEXT NOT NULL,
    "userId"      TEXT NOT NULL,
    "role"        TEXT NOT NULL DEFAULT 'admin',
    "permissions" JSONB NOT NULL DEFAULT '[]',
    "addedBy"     TEXT,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_userId_key" ON "AdminUser"("userId");

-- AddForeignKey (soft – no cascading delete so admin records outlive user deletion)
ALTER TABLE "AdminUser" ADD CONSTRAINT "AdminUser_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed super admin (kuhlaksana@gmail.com)
INSERT INTO "AdminUser" ("id", "userId", "role", "permissions", "addedBy")
SELECT gen_random_uuid()::text, u."id", 'super_admin', '[]'::jsonb, NULL
FROM "User" u
WHERE u."email" = 'kuhlaksana@gmail.com'
ON CONFLICT ("userId") DO NOTHING;
