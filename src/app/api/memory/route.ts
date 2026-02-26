import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

async function getUserId(session: any): Promise<string | null> {
  const user = await db.user.findUnique({ where: { email: session.user.email }, select: { id: true } });
  return user?.id ?? null;
}

// GET  -  list all memories
export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const memories = await db.agentMemory.findMany({
    where: { userId },
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ memories });
}

// POST  -  create memory
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { title, content, tags, pinned } = await req.json();
  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const memory = await db.agentMemory.create({
    data: {
      userId,
      title: title.trim().slice(0, 120),
      content: content.trim().slice(0, 4000),
      tags: Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string").slice(0, 10) : [],
      pinned: !!pinned,
    },
  });
  return NextResponse.json({ success: true, memory });
}

// PATCH  -  update memory
export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id, title, content, tags, pinned } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await db.agentMemory.findFirst({ where: { id, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: any = { updatedAt: new Date() };
  if (title !== undefined) data.title = title.trim().slice(0, 120);
  if (content !== undefined) data.content = content.trim().slice(0, 4000);
  if (tags !== undefined) data.tags = Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string").slice(0, 10) : [];
  if (pinned !== undefined) data.pinned = !!pinned;

  const memory = await db.agentMemory.update({ where: { id }, data });
  return NextResponse.json({ success: true, memory });
}

// DELETE  -  delete memory
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await db.agentMemory.findFirst({ where: { id, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.agentMemory.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
