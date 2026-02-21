import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { db } from "@/lib/db";
import { calculateMessageCost, deductCredits, getMinimumMessageCost } from "@/lib/credits";
import { checkRateLimit } from "@/lib/rate-limit";
import path from "path";
import fs from "fs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";

// ── Limits ──────────────────────────────────────────────────────
const MAX_MESSAGE_LENGTH = 32_000; // ~8k tokens, generous but bounded
const RATE_LIMIT_MESSAGES = 30;    // 30 messages per minute per user
const RATE_LIMIT_WINDOW   = 60;    // seconds

function generateTitle(message: string): string {
  const clean = message.replace(/\n/g, " ").trim();
  if (clean.length <= 40) return clean;
  const words = clean.split(" ");
  let title = "";
  for (const w of words) { if ((title + " " + w).length > 40) break; title += (title ? " " : "") + w; }
  return title + "...";
}

// Read user SOUL.md and build system prompt for OpenClaw injection
function getUserSystemPrompt(userId: string): string | null {
  try {
    const soulPath = path.join(OPENCLAW_DIR, "workspace", "users", userId, "SOUL.md");
    if (fs.existsSync(soulPath)) {
      return fs.readFileSync(soulPath, "utf8");
    }
  } catch {}
  return null;
}

// Ensure SOUL.md exists — write minimal fallback if onboarding was skipped
function ensureUserSoul(
  userId: string, agentName: string | null, personality: string | null,
  useCase: string | null, userName: string
): string {
  const soulPath = path.join(OPENCLAW_DIR, "workspace", "users", userId, "SOUL.md");
  if (!fs.existsSync(soulPath)) {
    const minimal = [
      `# ${agentName || "Jarvis"} — Private Agent for ${userName}`,
      "",
      `You are **${agentName || "Jarvis"}**, a private AI agent created exclusively for **${userName}**.`,
      "This session is completely private. Your memory, conversations, and context belong only to this user.",
      "Be helpful, precise, and warm. Introduce yourself briefly when starting a fresh conversation.",
    ].join("\n");
    fs.mkdirSync(path.dirname(soulPath), { recursive: true });
    fs.writeFileSync(soulPath, minimal, "utf8");
    return minimal;
  }
  return fs.readFileSync(soulPath, "utf8");
}

// Sanitize input — strip null bytes, limit length
function sanitizeMessage(raw: string): string {
  return raw.replace(/\0/g, "").trim().slice(0, MAX_MESSAGE_LENGTH);
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 401 });
    if ((user as any).suspended) return Response.json({ error: "Account suspended" }, { status: 403 });

    // ── Rate limit: 30 msg/min per user ──
    const rl = checkRateLimit(`chat:user:${user.id}`, { limit: RATE_LIMIT_MESSAGES, window: RATE_LIMIT_WINDOW });
    if (!rl.ok) {
      return Response.json(
        { error: "Too many messages. Slow down.", code: "RATE_LIMITED", retryAfter: rl.retryAfter },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    const currentBalance = Number((user as any).creditBalance) || 0;
    const plan = (user as any).plan || "trial";
    const trialUsed = (user as any).trialMessagesUsed || 0;
    const trialLimit = (user as any).trialMessagesLimit || 50;

    if (plan === "trial" && trialUsed >= trialLimit) {
      return Response.json({ error: "Trial expired", code: "TRIAL_EXPIRED", message: "Your 50 free trial messages are used up." }, { status: 402 });
    }
    if (plan !== "trial" && currentBalance < getMinimumMessageCost()) {
      return Response.json({ error: "Insufficient credits", code: "NO_CREDITS", balance: currentBalance }, { status: 402 });
    }

    const body = await req.json();
    const rawMessage = body.message;
    if (!rawMessage || typeof rawMessage !== "string") return Response.json({ error: "Message required" }, { status: 400 });

    // ── Sanitize + length guard ──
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

    // Save user message
    if (convId) {
      await db.message.create({ data: { conversationId: convId, userId: user.id, role: "user", content: message } });
      if (!isNew) {
        const conv = await db.conversation.findUnique({ where: { id: convId } });
        if (conv?.title === "New Chat") {
          await db.conversation.update({ where: { id: convId }, data: { title: generateTitle(message) } });
        }
      }
    }

    // ── Private per-user session key ──
    const ocSessionKey = `agent:user:${user.id}:main`;

    // ── Load + ensure SOUL.md — inject as system prompt ──
    const userName = user.name || session.user.email?.split("@")[0] || "User";
    const systemPrompt = ensureUserSoul(
      user.id, (user as any).agentName, (user as any).agentPersonality,
      (user as any).agentUseCase, userName
    );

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
            safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "meta", conversationId: convId })}

`));
          }

          await client.sendMessage({
            sessionKey: ocSessionKey,
            message,
            systemPrompt,  // ← injected per-user persona on every call
            onChunk: (chunk: string) => {
              fullResponse += chunk;
              safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "chunk", content: chunk })}

`));
            },
            onThinking: (thought: string) => {
              safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "thinking", content: thought })}

`));
            },
            onDone: async () => {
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
                }

                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: "usage", model: detectedModel, inputTokens, outputTokens,
                  cost: cost.totalCost, balance: creditResult.newBalance, plan,
                  trialUsed: plan === "trial" ? trialUsed + 1 : undefined,
                  trialLimit: plan === "trial" ? trialLimit : undefined,
                })}

`));
              } catch (e) { console.error("[chat] save/credit error:", e); }
              safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}

`));
              if (!streamClosed) { try { controller.close(); } catch {} streamClosed = true; }
            },
            onError: (error: string) => {
              safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error })}

`));
              if (!streamClosed) { try { controller.close(); } catch {} streamClosed = true; }
            },
          });
        } catch (error: any) {
          safeEnqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error.message })}

`));
          if (!streamClosed) { try { controller.close(); } catch {} streamClosed = true; }
        }
      },
    });

    return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
  } catch (error: any) {
    return Response.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
