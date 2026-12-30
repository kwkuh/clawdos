import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_EMAILS = [process.env.SUPER_ADMIN_EMAIL || "admin@clawdos.com"];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      agentName: true,
      agentPersonality: true,
      agentUseCase: true,
      onboarded: true,
      telegramChatId: true,
      telegramUsername: true,
      plan: true,
      creditBalance: true,
      trialMessagesUsed: true,
      trialMessagesLimit: true,
      createdAt: true,
      suspended: true,
      _count: {
        select: {
          conversations: true,
          messages: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Check for duplicates: same telegramChatId or telegramUsername across users
  const telegramMap = new Map<string, string[]>();
  for (const u of users) {
    if (u.telegramChatId) {
      const existing = telegramMap.get(u.telegramChatId) || [];
      existing.push(u.id);
      telegramMap.set(u.telegramChatId, existing);
    }
  }

  const duplicateTelegramIds = new Set<string>();
  telegramMap.forEach((userIds) => {
    if (userIds.length > 1) {
      userIds.forEach((uid) => duplicateTelegramIds.add(uid));
    }
  });

  const claws = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    agentName: u.agentName || null,
    personality: u.agentPersonality || null,
    useCase: u.agentUseCase || null,
    onboarded: u.onboarded,
    plan: u.plan,
    creditBalance: Number(u.creditBalance),
    trialUsed: u.trialMessagesUsed,
    trialLimit: u.trialMessagesLimit,
    suspended: u.suspended,
    telegram: u.telegramChatId
      ? {
          chatId: u.telegramChatId,
          username: u.telegramUsername || null,
          linked: true,
        }
      : { chatId: null, username: null, linked: false },
    conversations: u._count.conversations,
    messages: u._count.messages,
    createdAt: u.createdAt,
    // Flag if this user shares a Telegram account with another user
    duplicateTelegram: duplicateTelegramIds.has(u.id),
  }));

  const summary = {
    totalUsers: users.length,
    totalOnboarded: users.filter((u) => u.onboarded).length,
    totalWithAgent: users.filter((u) => u.agentName).length,
    totalTelegramLinked: users.filter((u) => u.telegramChatId).length,
    duplicateTelegramAccounts: duplicateTelegramIds.size,
    planBreakdown: {
      trial: users.filter((u) => u.plan === "trial").length,
      claw: users.filter((u) => u.plan === "claw").length,
      claw_pro: users.filter((u) => u.plan === "claw_pro").length,
      claw_team: users.filter((u) => u.plan === "claw_team").length,
    },
  };

  return NextResponse.json({ summary, claws });
}
