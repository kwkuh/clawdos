import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const search = req.nextUrl.searchParams.get("search") || "";
    const plan = req.nextUrl.searchParams.get("plan") || "";
    const status = req.nextUrl.searchParams.get("status") || "";
    const telegram = req.nextUrl.searchParams.get("telegram") || "";
    const sort = req.nextUrl.searchParams.get("sort") || "createdAt";
    const order = req.nextUrl.searchParams.get("order") || "desc";
    const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
    const limit = parseInt(req.nextUrl.searchParams.get("limit") || "50");

    const where: any = {};
    if (search) where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
      { agentName: { contains: search, mode: "insensitive" } },
      { telegramUsername: { contains: search, mode: "insensitive" } },
    ];
    if (plan && plan !== "all") where.plan = plan;
    if (status === "suspended") where.suspended = true;
    if (status === "active") where.suspended = false;
    if (status === "onboarded") where.onboarded = true;
    if (status === "not_onboarded") where.onboarded = false;
    if (telegram === "linked") where.telegramChatId = { not: null };
    if (telegram === "not_linked") where.telegramChatId = null;

    const orderBy: any = {};
    orderBy[sort] = order;

    const [users, total] = await Promise.all([
      db.user.findMany({
        where, orderBy,
        skip: (page - 1) * limit, take: limit,
        select: {
          id: true, name: true, email: true, image: true,
          plan: true, creditBalance: true, totalCreditsAdded: true,
          trialMessagesUsed: true, trialMessagesLimit: true,
          agentName: true, agentPersonality: true, agentUseCase: true,
          onboarded: true, suspended: true,
          telegramChatId: true, telegramUsername: true, telegramLinkedAt: true,
          stripeCustomerId: true, planExpiresAt: true,
          createdAt: true, updatedAt: true,
          _count: { select: { conversations: true, messages: true } },
        },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// PATCH  -  Update user (supports all fields)
export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { userId, action, ...updates } = body;
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    // Special actions
    if (action === "suspend") {
      await db.user.update({ where: { id: userId }, data: { suspended: true } });
      return NextResponse.json({ success: true, message: "User suspended" });
    }
    if (action === "unsuspend") {
      await db.user.update({ where: { id: userId }, data: { suspended: false } });
      return NextResponse.json({ success: true, message: "User unsuspended" });
    }
    if (action === "add_credits") {
      const amount = Number(updates.amount);
      if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
      await db.$transaction([
        db.$executeRaw`UPDATE "User" SET "creditBalance" = "creditBalance" + ${amount}, "totalCreditsAdded" = "totalCreditsAdded" + ${amount} WHERE id = ${userId}`,
        db.creditTransaction.create({
          data: { userId, type: "admin_add", amount, balance: 0, description: updates.reason || `Admin added $${amount.toFixed(2)} credits`, metadata: { admin: true } },
        }),
      ]);
      return NextResponse.json({ success: true, message: `Added $${amount.toFixed(2)} credits` });
    }
    if (action === "deduct_credits") {
      const amount = Number(updates.amount);
      if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
      await db.$transaction([
        db.$executeRaw`UPDATE "User" SET "creditBalance" = "creditBalance" - ${amount} WHERE id = ${userId}`,
        db.creditTransaction.create({
          data: { userId, type: "admin_deduct", amount: -amount, balance: 0, description: updates.reason || `Admin deducted $${amount.toFixed(2)} credits`, metadata: { admin: true } },
        }),
      ]);
      return NextResponse.json({ success: true, message: `Deducted $${amount.toFixed(2)} credits` });
    }
    if (action === "change_plan") {
      const newPlan = updates.plan;
      if (!["trial", "claw", "claw_pro", "claw_team"].includes(newPlan)) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
      await db.user.update({ where: { id: userId }, data: { plan: newPlan } });
      return NextResponse.json({ success: true, message: `Plan changed to ${newPlan}` });
    }
    if (action === "reset_trial") {
      await db.user.update({ where: { id: userId }, data: { trialMessagesUsed: 0 } });
      return NextResponse.json({ success: true, message: "Trial messages reset to 0" });
    }
    if (action === "unlink_telegram") {
      await db.user.update({ where: { id: userId }, data: { telegramChatId: null, telegramUsername: null, telegramLinkCode: null, telegramLinkedAt: null } });
      return NextResponse.json({ success: true, message: "Telegram unlinked" });
    }
    if (action === "update_agent") {
      const allowed: any = {};
      if (updates.agentName !== undefined) allowed.agentName = updates.agentName || null;
      if (updates.agentPersonality !== undefined) allowed.agentPersonality = updates.agentPersonality || null;
      if (updates.agentUseCase !== undefined) allowed.agentUseCase = updates.agentUseCase || null;
      await db.user.update({ where: { id: userId }, data: allowed });
      return NextResponse.json({ success: true, message: "Agent updated" });
    }

    // General field update
    const allowed: any = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.email !== undefined) allowed.email = updates.email;
    if (updates.plan !== undefined) allowed.plan = updates.plan;
    if (updates.suspended !== undefined) allowed.suspended = updates.suspended;
    if (updates.onboarded !== undefined) allowed.onboarded = updates.onboarded;
    if (updates.trialMessagesLimit !== undefined) allowed.trialMessagesLimit = parseInt(updates.trialMessagesLimit);

    if (Object.keys(allowed).length === 0) return NextResponse.json({ error: "No valid fields" }, { status: 400 });

    const user = await db.user.update({ where: { id: userId }, data: allowed });
    return NextResponse.json({ success: true, user });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// DELETE  -  Remove user and all data (cascade)
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { userId } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    // Cascade delete everything
    await db.$transaction([
      db.creditTransaction.deleteMany({ where: { userId } }),
      db.message.deleteMany({ where: { userId } }),
      db.conversation.deleteMany({ where: { userId } }),
      db.userApiKey.deleteMany({ where: { userId } }),
      db.account.deleteMany({ where: { userId } }),
      db.session.deleteMany({ where: { userId } }),
      db.user.delete({ where: { id: userId } }),
    ]);

    return NextResponse.json({ success: true, message: "User and all data deleted" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
