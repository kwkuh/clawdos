import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function getUserId() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  return user?.id || null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json([], { status: 401 });

  const messages = await db.message.findMany({
    where: { conversationId: params.id, userId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(messages);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { role, content, model } = await req.json();
  if (!role || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const message = await db.message.create({
    data: { conversationId: params.id, userId, role, content, model },
  });

  // Update conversation updatedAt
  await db.conversation.update({ where: { id: params.id }, data: { updatedAt: new Date() } });

  return NextResponse.json(message);
}

