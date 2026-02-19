import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/encryption";
import { syncUserByokKeys } from "@/lib/byok";

async function getUserId() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  return user?.id || null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await db.userApiKey.findMany({
    where: { userId },
    select: { id: true, provider: true, label: true, isActive: true, createdAt: true },
  });

  return NextResponse.json(keys);
}

export async function POST(req: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { provider, apiKey, label } = await req.json();
  if (!provider || !apiKey) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const encryptedKey = encrypt(apiKey);
  const result = await db.userApiKey.upsert({
    where: { userId_provider: { userId, provider } },
    create: { userId, provider, encryptedKey, label },
    update: { encryptedKey, label, isActive: true },
  });

  // Sync BYOK keys to OpenClaw agent dirs
  try {
    await syncUserByokKeys(userId);
  } catch (e) {
    console.error("[keys] Failed to sync BYOK keys:", e);
  }

  return NextResponse.json({ id: result.id, provider, label });
}

export async function DELETE(req: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const id = body.id;
  if (id) {
    await db.userApiKey.deleteMany({ where: { id, userId } });
  }

  // Re-sync after deletion
  try {
    await syncUserByokKeys(userId);
  } catch (e) {
    console.error("[keys] Failed to sync after delete:", e);
  }

  return NextResponse.json({ deleted: true });
}

