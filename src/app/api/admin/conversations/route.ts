
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";



export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const search = url.searchParams.get("search") || "";
  const userId = url.searchParams.get("userId") || "";

  const where: any = {};
  if (search) where.title = { contains: search, mode: "insensitive" };
  if (userId) where.userId = userId;

  const [conversations, total] = await Promise.all([
    db.conversation.findMany({
      where,
      include: {
        user: { select: { name: true, email: true, image: true } },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.conversation.count({ where }),
  ]);

  return NextResponse.json({ conversations, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { ids } = await req.json();
  if (!ids?.length) return NextResponse.json({ error: "No IDs" }, { status: 400 });
  await db.message.deleteMany({ where: { conversationId: { in: ids } } });
  await db.conversation.deleteMany({ where: { id: { in: ids } } });
  return NextResponse.json({ deleted: ids.length });
}
