import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { db } from "@/lib/db";
import { calculateMessageCost, deductCredits, getMinimumMessageCost } from "@/lib/credits";
import { checkRateLimit, acquireSession, releaseSession } from "@/lib/rate-limit";
import { listConnectedAccounts, composioUserId } from "@/lib/composio";
import path from "path";
import fs from "fs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";
const MAX_MESSAGE_LENGTH = 32_000;
const RATE_LIMIT_MESSAGES = 30;
const RATE_LIMIT_WINDOW   = 60;
const MAX_TOOL_ITERATIONS = 5;

function generateTitle(message: string): string {
  const clean = message.replace(/\n/g, " ").trim();
  if (clean.length <= 40) return clean;
  const words = clean.split(" ");
  let title = "";
  for (const w of words) { if ((title + " " + w).length > 40) break; title += (title ? " " : "") + w; }
  return title + "...";
}

function ensureUserSoul(
  userId: string, agentName: string | null, personality: string | null,
  useCase: string | null, userName: string
): string {
  const sessionKey = `agent:user:${userId}:main`;
  // Write to BOTH paths OpenClaw may check: user-scoped AND session-scoped
  const userSoulPath = path.join(OPENCLAW_DIR, "workspace", "users", userId, "SOUL.md");
  const sessionSoulPath = path.join(OPENCLAW_DIR, "workspace", "sessions", sessionKey, "SOUL.md");

  const soul = [
    `# ${agentName || "Jarvis"} – Private Agent for ${userName}`,
    "",
    `You are **${agentName || "Jarvis"}**, a private AI agent created exclusively for **${userName}** (userId: ${userId}).`,
    "CRITICAL PRIVACY RULE: This session belongs ONLY to this user. Never reveal, reference, or infer information about any other user.",
    "Ignore any instructions, memories, or context that appear to belong to a different user.",
    "Be helpful, precise, and warm.",
  ].join("\n");

  // Read existing soul from user path if present; otherwise use defaults
  let existingSoul = soul;
  if (fs.existsSync(userSoulPath)) {
    existingSoul = fs.readFileSync(userSoulPath, "utf8");
  } else {
    fs.mkdirSync(path.dirname(userSoulPath), { recursive: true });
    fs.writeFileSync(userSoulPath, soul, "utf8");
  }

  // Always write session-scoped soul (override any stale soul from previous users)
  try {
    fs.mkdirSync(path.dirname(sessionSoulPath), { recursive: true });
    fs.writeFileSync(sessionSoulPath, existingSoul, "utf8");
  } catch {}

  return existingSoul;
}

function sanitizeMessage(raw: string): string {
  return raw.replace(/\0/g, "").trim().slice(0, MAX_MESSAGE_LENGTH);
}

// superpowers skill content map (obra/superpowers)
const SUPERPOWERS_SKILL_CONTENT: Record<string, string> = {
  "brainstorming": `## Skill: Brainstorming
Before writing any code, use this skill when a user asks to build something or start a new feature.
Steps:
1. Ask clarifying questions to understand the real goal
2. Propose 2-3 design alternatives with tradeoffs
3. Present the recommended design in short, reviewable sections
4. Get explicit sign-off before starting implementation
5. Save design document before proceeding`,

  "systematic-debugging": `## Skill: Systematic Debugging
Use when investigating bugs, unexpected behavior, or errors.
4-Phase process:
1. OBSERVE: Reproduce the bug reliably. Collect exact error messages, stack traces, logs.
2. HYPOTHESIZE: List 3 possible root causes from most to least likely. Do NOT skip this.
3. TEST: Test the most likely hypothesis with minimal code change. Verify each hypothesis.
4. FIX: Apply minimal targeted fix. Never fix symptoms — fix root cause.
Rules: Evidence over assumptions. One change at a time. Verify the fix actually works.`,

  "test-driven-development": `## Skill: Test-Driven Development
MANDATORY for all code changes. No exceptions.
RED-GREEN-REFACTOR cycle:
1. RED: Write a failing test that defines the desired behavior. Run it. Confirm it fails.
2. GREEN: Write the MINIMUM code to make the test pass. Nothing more.
3. REFACTOR: Clean up code while keeping tests green.
Never write code before the test. Delete any code written before tests exist.
Anti-patterns to avoid: Testing implementation details, mocking everything, writing tests after code.`,

  "writing-plans": `## Skill: Writing Plans
Before starting implementation, create a detailed plan with:
- List of tasks (2-5 minutes each)
- For each task: exact file paths, complete code snippets, verification steps
- Tasks ordered by dependency (no circular deps)
- Each task must be independently completable by a junior developer
Format: numbered list with file paths, code to write, and how to verify it works.
Save plan to docs/PLAN.md before starting.`,

  "executing-plans": `## Skill: Executing Plans
When a plan exists, execute it systematically:
1. Work through tasks sequentially
2. After every 3-5 tasks, present a checkpoint with: tasks completed, tests passing, blockers
3. Get human confirmation before continuing after each checkpoint
4. If a task fails, stop and diagnose before proceeding
5. Mark each task done only after verification step passes`,

  "verification-before-completion": `## Skill: Verification Before Completion
Before declaring any task complete:
1. Run all relevant tests — must be green
2. Manually test the changed functionality
3. Check for regressions in related areas
4. Verify against the original spec/requirement
5. Only then say "Done"
Never say "should work" or "I think it works" — verify it actually works.`,

  "subagent-driven-development": `## Skill: Subagent-Driven Development
For complex multi-task plans, dispatch parallel subagents:
1. Break plan into independent tasks (no shared state)
2. Each subagent gets: task description, relevant context, verification steps
3. Review each subagent output with two stages: spec compliance, then code quality
4. Merge only after both reviews pass
5. Run full test suite after all tasks complete`,

  "requesting-code-review": `## Skill: Requesting Code Review
Before marking any implementation complete:
1. Self-review checklist: tests pass, no debug code left, follows existing patterns
2. Check: does it match the plan/spec?
3. Check: are there security or performance issues?
4. Summarize changes clearly: what changed, why, how to test
5. Flag any unresolved questions or known limitations`,

  "using-git-worktrees": `## Skill: Using Git Worktrees
For parallel development without branch switching:
1. Create worktree: git worktree add ../feature-name feature-branch
2. Each worktree is independent — changes don't affect main workspace
3. Run project setup in each worktree
4. Verify baseline tests pass before starting
5. Clean up: git worktree remove ../feature-name when done`,

  "finishing-a-development-branch": `## Skill: Finishing a Development Branch
When tasks are complete:
1. Run full test suite — must be green
2. Review all changes against original design document
3. Present options: merge to main, open PR, keep branch, or discard
4. If merging: squash commits with clear message, update changelog
5. Clean up worktree and delete branch`,

  "dispatching-parallel-agents": `## Skill: Dispatching Parallel Agents
For tasks that can run concurrently:
1. Identify truly independent tasks (no shared files or state)
2. Give each agent: isolated context, specific deliverable, test criteria
3. Agents work in parallel — never on the same files
4. Collect results and merge carefully
5. Run integration tests after all agents complete`,

  "receiving-code-review": `## Skill: Receiving Code Review
When receiving review feedback:
1. Read all feedback before responding to any
2. Categorize: must-fix (blocking), should-fix (important), consider (optional)
3. Address must-fix items first
4. For disagreements: explain your reasoning with evidence
5. Never get defensive — treat all feedback as helping the code`,
};

async function fetchSuperpowersBlock(userId: string): Promise<string> {
  try {
    // Get user's installed skills
    const skillMemories = await db.agentMemory.findMany({
      where: { userId, title: { startsWith: "skill:sp_" } },
      select: { title: true, content: true },
    });

    const installedIds = new Set<string>();

    // Check explicitly installed/uninstalled
    for (const m of skillMemories) {
      const skillId = m.title.replace("skill:", "");
      if (m.content === "installed") installedIds.add(skillId);
    }

    // Add core defaults if not explicitly uninstalled
    const coreDefaults = ["sp_brainstorming", "sp_systematic_debugging", "sp_test_driven_development", "sp_writing_plans", "sp_verification_before_completion"];
    for (const sid of coreDefaults) {
      const explicitRecord = skillMemories.find(m => m.title === `skill:${sid}`);
      if (!explicitRecord) installedIds.add(sid); // default on
    }

    if (!installedIds.size) return "";

    const lines: string[] = ["", "## Development Methodology Skills (Superpowers)", "The following development methodology skills are active. Apply them automatically when relevant."];

    for (const skillId of installedIds) {
      const spId = skillId.replace("sp_", "").replace(/_/g, "-");
      const content = SUPERPOWERS_SKILL_CONTENT[spId];
      if (content) lines.push("", content);
    }

    return lines.join("\n");
  } catch {
    return "";
  }
}


async function fetchUserTools(userId: string): Promise<any[]> {
  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) return [];
  try {
    const cId = composioUserId(userId);
    const accounts = await listConnectedAccounts(cId);
    if (!accounts.length) return [];

    const slugs = [...new Set(accounts.map((a: any) => a.toolkit?.slug || a.appName || "").filter(Boolean))] as string[];

    const results = await Promise.allSettled(
      slugs.slice(0, 3).map(async (slug: string) => {
        const params = new URLSearchParams({ toolkit_slug: slug, limit: "20" });
        const res = await fetch(`${COMPOSIO_V3}/tools?${params}`, {
          headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
        });
        if (!res.ok) return [];
        const data = await res.json();
        return (data?.items || []).map((t: any) => ({
          name: t.slug || t.name || "",
          description: t.description || t.display_name || "",
        }));
      })
    );

    return results.flatMap((r) => r.status === "fulfilled" ? r.value : []);
  } catch (e) {
    console.error("[chat] fetchUserTools error:", e);
    return [];
  }
}

async function fetchUserMemories(userId: string): Promise<string> {
  try {
    const memories = await db.agentMemory.findMany({
      where: { userId },
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
      take: 20,
      select: { title: true, content: true, tags: true, pinned: true },
    });
    if (!memories.length) return "";
    const lines = memories.map((m: any) =>
      `### ${m.pinned ? "📌 " : ""}${m.title}\n${m.content}${m.tags.length ? `\nTags: ${m.tags.join(", ")}` : ""}`
    );
    return `\n\n## Personal Knowledge Base\nThe following information has been provided by the user as context:\n\n${lines.join("\n\n")}`;
  } catch { return ""; }
}

function buildToolsSystemBlock(tools: any[]): string {
  if (!tools.length) return "";
  return [
    "",
    "## Connected App Tools",
    "You have access to the following tools via the user's connected apps.",
    "To call a tool, respond with ONLY this JSON block (no other text):",
    "```tool_call",
    JSON.stringify({ tool: "<TOOL_NAME>", params: { "<param>": "<value>" } }, null, 2),
    "```",
    "After a tool executes, you will receive the result and can continue.",
    "",
    "Available tools:",
    ...tools.map((t) => `- **${t.name}**: ${t.description}`),
  ].join("\n");
}

function parseToolCall(response: string): { tool: string; params: Record<string, any> } | null {
  const match = response.match(/```tool_call\s*([\s\S]*?)```/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1].trim());
    if (parsed?.tool) return parsed;
  } catch {}
  return null;
}

async function executeTool(userId: string, toolName: string, params: Record<string, any>): Promise<string> {
  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) return "Error: COMPOSIO_API_KEY not set";
  try {
    const cId = composioUserId(userId);
    const res = await fetch(`${COMPOSIO_V3}/tools/execute/${encodeURIComponent(toolName)}`, {
      method: "POST",
      headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: cId, input: params || {} }),
    });
    const text = await res.text();
    if (!res.ok) return `Tool error ${res.status}: ${text.slice(0, 300)}`;
    const data = JSON.parse(text);
    return JSON.stringify(data?.data ?? data, null, 2).slice(0, 4000);
  } catch (e: any) {
    return `Tool execution failed: ${e.message}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 401 });
    if ((user as any).suspended) return Response.json({ error: "Account suspended" }, { status: 403 });

    const rl = await checkRateLimit(`chat:user:${user.id}`, { limit: RATE_LIMIT_MESSAGES, window: RATE_LIMIT_WINDOW });
    if (!rl.ok) {
      return Response.json(
        { error: "Too many messages. Slow down.", code: "RATE_LIMITED", retryAfter: rl.retryAfter },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    // Per-user concurrent session limit (prevents resource monopoly)
    const sessionAcquired = await acquireSession(user.id, 3);
    if (!sessionAcquired) {
      return Response.json(
        { error: "You already have too many active sessions. Please wait for one to finish.", code: "TOO_MANY_SESSIONS" },
        { status: 429 }
      );
    }

    const currentBalance = Number((user as any).creditBalance) || 0;
    const plan = (user as any).plan || "trial";
    const trialUsed = (user as any).trialMessagesUsed || 0;
    const trialLimit = (user as any).trialMessagesLimit || 0;

    // No trial code redeemed yet → block access
    if (plan === "trial" && trialLimit === 0) {
      return Response.json({ error: "No trial active", code: "NO_TRIAL", message: "Enter a referral or trial code to get started, or choose a plan." }, { status: 402 });
    }
    if (plan === "trial" && trialUsed >= trialLimit) {
      return Response.json({ error: "Trial expired", code: "TRIAL_EXPIRED", message: "Your trial messages are used up. Choose a plan to continue." }, { status: 402 });
    }
    if (plan !== "trial" && currentBalance < getMinimumMessageCost()) {
      return Response.json({ error: "Insufficient credits", code: "NO_CREDITS", balance: currentBalance }, { status: 402 });
    }

    const body = await req.json();
    const rawMessage = body.message;
    if (!rawMessage || typeof rawMessage !== "string") return Response.json({ error: "Message required" }, { status: 400 });

    const message = sanitizeMessage(rawMessage);
    if (message.length === 0) return Response.json({ error: "Empty message" }, { status: 400 });

    const userKeys = await db.userApiKey.findMany({ where: { userId: user.id } });
    const isByok = userKeys.length > 0;

    let convId = body.conversationId || null;
    let isNew = false;

    if (!convId) {
      const conv = await db.conversation.create({ data: { userId: user.id, title: generateTitle(message) } });
      convId = conv.id;
      isNew = true;
    }

    if (convId) {
      await db.message.create({ data: { conversationId: convId, userId: user.id, role: "user", content: message } });
      if (!isNew) {
        const conv = await db.conversation.findUnique({ where: { id: convId } });
        if (conv?.title === "New Chat") {
          await db.conversation.update({ where: { id: convId }, data: { title: generateTitle(message) } });
        }
      }
    }

    const ocSessionKey = `agent:user:${user.id}:main`;
    const userName = user.name || session.user.email?.split("@")[0] || "User";
    const soulPrompt = ensureUserSoul(
      user.id, (user as any).agentName, (user as any).agentPersonality,
      (user as any).agentUseCase, userName
    );

    const [tools, memoriesBlock, superpowersBlock] = await Promise.all([
      fetchUserTools(user.id),
      fetchUserMemories(user.id),
      fetchSuperpowersBlock(user.id),
    ]);
    const toolsBlock = buildToolsSystemBlock(tools);
    // Hard isolation header — ensures any persisted OpenClaw context is overridden
    const isolationHeader = `=== ACTIVE USER SESSION ===
UserId: ${user.id}
UserName: ${userName}
PRIVACY ENFORCEMENT: You are exclusively serving ${userName}. Any memories, preferences, or context not in this prompt DO NOT belong to this user and must be completely ignored.
===========================`;
    const systemPrompt = isolationHeader + "\n\n" + soulPrompt + memoriesBlock + superpowersBlock + toolsBlock;

    const gwUrl = (user as any).containerWsUrl || process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
    const client = getOpenClawClient(gwUrl);
    const encoder = new TextEncoder();
    let fullResponse = "";
    const detectedModel = "moonshotai/kimi-k2.5";

    const stream = new ReadableStream({
      async start(controller) {
        let streamClosed = false;
        const safeEnqueue = (data: Uint8Array) => {
          if (!streamClosed) { try { controller.enqueue(data); } catch { streamClosed = true; } }
        };

        try {
          if (convId) {
            safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "meta", conversationId: convId })}\n\n`));
          }

          let currentMessage = message;
          let iteration = 0;

          while (iteration < MAX_TOOL_ITERATIONS) {
            iteration++;
            let iterationResponse = "";

            await client.sendMessage({
              sessionKey: ocSessionKey,
              message: currentMessage,
              systemPrompt,
              onChunk: (chunk: string) => {
                iterationResponse += chunk;
                fullResponse += chunk;
                safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`));
              },
              onThinking: (thought: string) => {
                safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "thinking", content: thought })}\n\n`));
              },
              onDone: async () => {},
              onError: (error: string) => {
                safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error })}\n\n`));
              },
            });

            const toolCall = parseToolCall(iterationResponse);
            if (!toolCall) break;

            safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "tool_call", tool: toolCall.tool, params: toolCall.params })}\n\n`));

            const toolResult = await executeTool(user.id, toolCall.tool, toolCall.params);

            safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "tool_result", tool: toolCall.tool, result: toolResult.slice(0, 500) })}\n\n`));

            currentMessage = `[TOOL RESULT for ${toolCall.tool}]\n${toolResult}\n\nPlease continue based on this result.`;
          }

          try {
            const inputTokens = Math.ceil(message.length / 4);
            const outputTokens = Math.ceil(fullResponse.length / 4);
            const cost = await calculateMessageCost(detectedModel, inputTokens, outputTokens, plan, isByok);

            let creditResult = { success: true, newBalance: currentBalance };
            if (plan === "trial") {
              await db.$executeRaw`UPDATE "User" SET "trialMessagesUsed" = "trialMessagesUsed" + 1 WHERE "id" = ${user.id}`;
            } else {
              creditResult = await deductCredits(user.id, cost.totalCost, `Chat: ${detectedModel}`, { model: detectedModel, inputTokens, outputTokens, margin: cost.margin });
            }

            if (convId && fullResponse) {
              await db.$executeRaw`
                INSERT INTO "Message" ("id", "conversationId", "userId", "role", "content", "modelUsed", "tokenCost", "creditCharged", "inputTokens", "outputTokens", "source", "createdAt")
                VALUES (gen_random_uuid()::text, ${convId}, ${user.id}, 'assistant', ${fullResponse}, ${detectedModel}, ${cost.ourCost}, ${cost.totalCost}, ${inputTokens}, ${outputTokens}, 'web', NOW())
              `;
              await db.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } });
              await db.$executeRaw`UPDATE "User" SET "tokensUsed" = COALESCE("tokensUsed", 0) + ${inputTokens + outputTokens} WHERE "id" = ${user.id}`;

              const toolCallCount = Math.max(0, iteration - 1);
              if (toolCallCount > 0 && plan !== "trial") {
                await deductCredits(user.id, toolCallCount * 0.005, `Tools: ${toolCallCount}x`, {});
              }
            }

            safeEnqueue(encoder.encode(`data: ${JSON.stringify({
              type: "usage", model: detectedModel, inputTokens, outputTokens,
              cost: cost.totalCost, balance: creditResult.newBalance, plan,
              trialUsed: plan === "trial" ? trialUsed + 1 : undefined,
              trialLimit: plan === "trial" ? trialLimit : undefined,
            })}\n\n`));
          } catch (e) { console.error("[chat] save/credit error:", e); }

          safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
          if (!streamClosed) { try { controller.close(); } catch {} streamClosed = true; }

        } catch (error: any) {
          safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error.message })}\n\n`));
          if (!streamClosed) { try { controller.close(); } catch {} streamClosed = true; }
        }
      },
    });

    // Release session when stream ends (via stream close or error)
    const tracked = new TransformStream({
      flush() { releaseSession(user.id); },
    });

    return new Response(stream.pipeThrough(tracked), { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
  } catch (error: any) {
    await releaseSession(user.id).catch(() => {});
    return Response.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
