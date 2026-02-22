import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const VALID_SCHEDULES = [
  "once", "*/30 * * * *", "0 * * * *", "0 9 * * *", "0 9 * * 1",
  "0 9 1 * *", "0 9 * * 1-5",
];

async function getUserId(session: any): Promise<string | null> {
  const user = await db.user.findUnique({ where: { email: session.user.email }, select: { id: true, plan: true } });
  return user?.id ?? null;
}

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const tasks = await db.scheduledTask.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { title, prompt, schedule, runAt } = await req.json();
  if (!title?.trim() || !prompt?.trim() || !schedule) {
    return NextResponse.json({ error: "title, prompt, schedule required" }, { status: 400 });
  }

  const task = await db.scheduledTask.create({
    data: {
      userId,
      title: title.trim().slice(0, 100),
      prompt: prompt.trim().slice(0, 2000),
      schedule,
      runAt: schedule === "once" && runAt ? new Date(runAt) : null,
      enabled: true,
    },
  });
  return NextResponse.json({ success: true, task });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id, title, prompt, schedule, runAt, enabled } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await db.scheduledTask.findFirst({ where: { id, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: any = {};
  if (title !== undefined) data.title = title.trim().slice(0, 100);
  if (prompt !== undefined) data.prompt = prompt.trim().slice(0, 2000);
  if (schedule !== undefined) data.schedule = schedule;
  if (runAt !== undefined) data.runAt = new Date(runAt);
  if (enabled !== undefined) data.enabled = !!enabled;

  const task = await db.scheduledTask.update({ where: { id }, data });
  return NextResponse.json({ success: true, task });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = await getUserId(session);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await req.json();
  const existing = await db.scheduledTask.findFirst({ where: { id, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.scheduledTask.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
