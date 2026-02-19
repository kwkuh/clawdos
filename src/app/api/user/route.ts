import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";

async function getUser() {
  const session = await getServerSession();
  if (!session?.user?.email) return null;
  return db.user.findUnique({
    where: { email: session.user.email },
    include: { apiKeys: { select: { id: true, provider: true, label: true, isActive: true, createdAt: true } } },
  });
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    tier: user.tier,
    tokensUsed: user.tokensUsed,
    tokensLimit: user.tokensLimit,
    apiKeys: user.apiKeys,
    createdAt: user.createdAt,
  });
}

