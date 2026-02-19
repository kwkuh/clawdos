import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: { telegramChatId: true, telegramUsername: true, telegramLinkedAt: true, telegramLinkCode: true },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    connected: !!user.telegramChatId,
    username: user.telegramUsername,
    linkedAt: user.telegramLinkedAt,
    pendingCode: user.telegramLinkCode,
  });
}
