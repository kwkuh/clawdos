
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(req.url);
  const limit = parseInt(url.searchParams.get("limit") || "50");
  const since = url.searchParams.get("since");

  const where: any = {};
  if (since) where.createdAt = { gte: new Date(since) };

  const [messages, signups, transactions] = await Promise.all([
    db.message.findMany({
      where: { ...where, role: "user" },
      include: {
        user: { select: { name: true, email: true } },
        conversation: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    db.user.findMany({
      where: where.createdAt ? { createdAt: where.createdAt } : undefined,
      select: { id: true, name: true, email: true, createdAt: true, plan: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.creditTransaction.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  // Merge into unified activity feed
  const feed = [
    ...messages.map(m => ({ type: "message" as const, time: m.createdAt, user: m.user?.name || m.user?.email, detail: m.conversation?.title || "New chat", extra: (m.content || "").substring(0, 100) })),
    ...signups.map(s => ({ type: "signup" as const, time: s.createdAt, user: s.name || s.email, detail: `New ${s.plan} user`, extra: s.email })),
    ...transactions.map(t => ({ type: "credit" as const, time: t.createdAt, user: (t as any).user?.name || (t as any).user?.email, detail: `${t.type}: $${Math.abs(Number(t.amount)).toFixed(4)}`, extra: t.description })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, limit);

  return NextResponse.json({ feed, total: feed.length });
}
