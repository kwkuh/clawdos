import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// GET  -  return user's installed skills + plan
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, plan: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Skills stored as AgentMemory with title "skill:{id}"
  const skillMemories = await db.agentMemory.findMany({
    where: { userId: user.id, title: { startsWith: "skill:" } },
    select: { title: true, content: true },
  });

  const installed: Record<string, boolean> = {};
  for (const m of skillMemories) {
    const skillId = m.title.replace("skill:", "");
    installed[skillId] = m.content === "installed";
  }

  // Default installed for all plans
  if (!("memory" in installed)) installed["memory"] = true;
  if (!("web_search" in installed)) installed["web_search"] = true;

  // Superpowers core skills  -  enabled by default for all users
  const spCoreDefaults = ["sp_brainstorming", "sp_systematic_debugging", "sp_test_driven_development", "sp_writing_plans", "sp_verification_before_completion"];
  for (const sid of spCoreDefaults) {
    if (!(sid in installed)) installed[sid] = true;
  }

  // Claw+ plans get more defaults pre-installed
  const plan = user.plan || "free";
  if (!("email_mgmt" in installed)) installed["email_mgmt"] = true;
  if (!("calendar" in installed)) installed["calendar"] = true;
  if (!("file_analysis" in installed)) installed["file_analysis"] = true;

  return NextResponse.json({ installed, plan });
}

// POST  -  install or uninstall a skill
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, plan: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await req.json();
  const { skillId, action } = body;
  if (!skillId || !["install", "uninstall"].includes(action)) {
    return NextResponse.json({ error: "skillId and action (install|uninstall) required" }, { status: 400 });
  }

  // Check tier requirements
  const TIER_ORDER: Record<string, number> = { all: 0, claw: 1, claw_pro: 2 };
  const PLAN_TIER: Record<string, number> = { trial: 0, claw: 1, claw_pro: 2, claw_team: 2 };
  const SKILL_TIERS: Record<string, string> = {
    web_search: "all", code_exec: "all", email_mgmt: "all", calendar: "all",
    file_analysis: "all", image_gen: "claw", memory: "all", data_analysis: "claw",
    notion: "claw", github: "claw", slack: "claw", google_sheets: "all",
    browser_use: "claw_pro", telegram: "all", youtube: "claw",
  };

  const skillTier = SKILL_TIERS[skillId] || "all";
  const userTierLevel = PLAN_TIER[user.plan] ?? 0;
  const requiredLevel = TIER_ORDER[skillTier] ?? 0;

  if (action === "install" && requiredLevel > userTierLevel) {
    return NextResponse.json(
      { error: "Upgrade required to install this skill", tier: skillTier },
      { status: 403 }
    );
  }

  // Upsert skill memory record
  const title = `skill:${skillId}`;
  const existing = await db.agentMemory.findFirst({
    where: { userId: user.id, title },
  });

  if (existing) {
    await db.agentMemory.update({
      where: { id: existing.id },
      data: { content: action === "install" ? "installed" : "uninstalled", updatedAt: new Date() },
    });
  } else {
    await db.agentMemory.create({
      data: {
        userId: user.id,
        title,
        content: action === "install" ? "installed" : "uninstalled",
        tags: ["skill"],
        pinned: false,
      },
    });
  }

  return NextResponse.json({ success: true, action, skillId });
}
