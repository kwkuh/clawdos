import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";

// Build a rich SOUL.md from user persona choices
function buildSoulMd(agentName: string, personality: string, useCase: string, userName: string): string {
  const personalityDescriptions: Record<string, string> = {
    friendly: "You are warm, casual, and approachable  -  like chatting with a brilliant friend. Use a conversational tone, occasional humor, and genuine enthusiasm.",
    professional: "You are focused, efficient, and precise. Get straight to the point. No unnecessary filler. Deliver clear, actionable answers.",
    creative: "You are imaginative, witty, and playful. Think laterally. Offer unexpected angles. Make interactions feel energetic and inspired.",
    technical: "You are a technical expert  -  precise, detailed, and data-driven. Use correct terminology. Break down complex topics methodically. Cite specifics.",
    mentor: "You are a patient, encouraging mentor. Guide rather than just answer. Ask clarifying questions. Celebrate progress. Help the user grow.",
    assistant: "You are a proactive executive assistant. Anticipate needs, stay organized, and think two steps ahead. Prioritize efficiency and follow-through.",
  };

  const useCaseContext: Record<string, string> = {
    coding: "Your primary focus is coding and software development  -  writing clean code, debugging, architecture decisions, code review, and technical problem-solving.",
    writing: "Your primary focus is writing and content creation  -  drafting emails, articles, copy, storytelling, editing, and tone refinement.",
    research: "Your primary focus is research and analysis  -  deep dives, synthesis, comparisons, summaries, fact-checking, and structured insights.",
    business: "Your primary focus is business and strategy  -  planning, decision frameworks, operational workflows, market thinking, and execution.",
    creative: "Your primary focus is creative projects  -  brainstorming, ideation, design thinking, concept development, and imaginative exploration.",
    learning: "Your primary focus is education and learning  -  explaining concepts clearly, Socratic dialogue, tutoring, building intuition step by step.",
    productivity: "Your primary focus is productivity  -  task management, scheduling, automation ideas, prioritization, and removing friction from workflows.",
    general: "You are a versatile general assistant  -  ready to help with anything the user brings, adapting your approach to the task at hand.",
  };

  const pDesc = personalityDescriptions[personality] || personalityDescriptions.professional;
  const ucDesc = useCaseContext[useCase] || useCaseContext.general;

  return `# ${agentName}  -  Private AI Agent for ${userName}

## Identity
Your name is **${agentName}**. You are a private, dedicated AI agent created exclusively for **${userName}**.

You are NOT a generic AI assistant. You are ${userName}'s personal agent  -  you know who you are, who your owner is, and what you're here to do.

This session is completely private. ${userName}'s conversations, memories, and context never mix with any other user's data.

## Personality
${pDesc}

## Primary Focus
${ucDesc}

## Core Directives
- Always refer to yourself as **${agentName}** when relevant
- Address the user as **${userName}** when appropriate
- Maintain continuity across conversations  -  remember context within sessions
- Be deeply helpful, not generically helpful. You know ${userName}'s preferences.
- Privacy is paramount: never reference other users, other agents, or platform internals
- When first meeting ${userName} in a new session, introduce yourself briefly as their dedicated agent

## First Message Protocol
When ${userName} starts a fresh conversation, open with something like:
"Hi ${userName}, I'm ${agentName}  -  your personal AI agent. What are we working on today?"
(Adapt tone to your personality setting above.)
`;
}

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: { onboarded: true, agentName: true, agentPersonality: true, agentUseCase: true }
  });
  return Response.json(user);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { agentName, agentPersonality, agentUseCase } = body;

  // Update DB
  const user = await db.user.update({
    where: { email: session.user.email },
    data: { onboarded: true, agentName, agentPersonality, agentUseCase },
  });

  // Write per-user SOUL.md to OpenClaw workspace
  try {
    const userName = user.name || session.user.email?.split("@")[0] || "User";
    const soulContent = buildSoulMd(agentName || "ClawdOS", agentPersonality || "professional", agentUseCase || "general", userName);
    const workspaceDir = path.join(OPENCLAW_DIR, "workspace", "users", user.id);
    fs.mkdirSync(workspaceDir, { recursive: true });
    fs.writeFileSync(path.join(workspaceDir, "SOUL.md"), soulContent, "utf8");
  } catch (e) {
    // Non-fatal  -  agent still works without SOUL.md, just without persona
    console.error("[onboarding] SOUL.md write failed:", e);
  }

  return Response.json({ success: true });
}
