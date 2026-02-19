import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const search = req.nextUrl.searchParams.get("search") || "";
    const tier = req.nextUrl.searchParams.get("tier") || "";
    const status = req.nextUrl.searchParams.get("status") || "";
    const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
    const limit = parseInt(req.nextUrl.searchParams.get("limit") || "20");

    const where: any = {};
    if (search) where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } }
    ];
    if (tier && tier !== "ALL") where.tier = tier;
    if (status === "suspended") where.suspended = true;
    if (status === "active") where.suspended = { not: true };

    const [users, total] = await Promise.all([
      db.user.findMany({
        where, orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit, take: limit,
        select: {
          id: true, name: true, email: true, image: true,
          tier: true, tokensUsed: true, tokensLimit: true,
          suspended: true, createdAt: true, updatedAt: true,
          _count: { select: { conversations: true, messages: true, apiKeys: true } }
        },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { userId, ...updates } = body;
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    const allowed: any = {};
    if (updates.tier !== undefined) allowed.tier = updates.tier;
    if (updates.tokensLimit !== undefined) allowed.tokensLimit = parseInt(updates.tokensLimit);
    if (updates.tokensUsed !== undefined) allowed.tokensUsed = parseInt(updates.tokensUsed);
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.suspended !== undefined) allowed.suspended = updates.suspended;

    const user = await db.user.update({ where: { id: userId }, data: allowed });
    return NextResponse.json({ success: true, user: { id: user.id, tier: user.tier, tokensLimit: user.tokensLimit, suspended: (user as any).suspended } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { userId } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    // Cascade delete: messages -> conversations -> apiKeys -> user
    await db.message.deleteMany({ where: { conversation: { userId } } });
    await db.conversation.deleteMany({ where: { userId } });
    await db.userApiKey.deleteMany({ where: { userId } });
    await db.user.delete({ where: { id: userId } });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
