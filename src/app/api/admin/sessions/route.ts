
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Active sessions = conversations with messages in the last hour
  const activeSessions = await db.$queryRaw`
    SELECT c.id, c.title, c."updatedAt",
      u.name as "userName", u.email as "userEmail", u.plan,
      (SELECT COUNT(*)::int FROM "Message" m WHERE m."conversationId" = c.id) as "messageCount",
      (SELECT m."modelUsed" FROM "Message" m WHERE m."conversationId" = c.id ORDER BY m."createdAt" DESC LIMIT 1) as "lastModel",
      (SELECT m."createdAt" FROM "Message" m WHERE m."conversationId" = c.id ORDER BY m."createdAt" DESC LIMIT 1) as "lastMessageAt"
    FROM "Conversation" c
    JOIN "User" u ON u.id = c."userId"
    WHERE c."updatedAt" > NOW() - INTERVAL '1 hour'
    ORDER BY c."updatedAt" DESC
  ` as any[];

  // Recent sessions = last 24 hours
  const recentSessions = await db.$queryRaw`
    SELECT c.id, c.title, c."updatedAt",
      u.name as "userName", u.email as "userEmail",
      (SELECT COUNT(*)::int FROM "Message" m WHERE m."conversationId" = c.id) as "messageCount"
    FROM "Conversation" c
    JOIN "User" u ON u.id = c."userId"
    WHERE c."updatedAt" > NOW() - INTERVAL '24 hours'
    ORDER BY c."updatedAt" DESC
    LIMIT 50
  ` as any[];

  return NextResponse.json({
    active: activeSessions,
    recent: recentSessions,
    activeCount: activeSessions.length,
    recentCount: recentSessions.length,
  });
}
