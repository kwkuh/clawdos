import { PrismaClient } from "@prisma/client";
import WebSocket from "ws";

const prisma = new PrismaClient();

const OPENCLAW_WS_URL = process.env.OPENCLAW_WS_URL || "ws://host.docker.internal:18790";
const OPENCLAW_TIMEOUT_MS = 120_000; // 2-minute timeout per task

export interface ExecutionResult {
  success: boolean;
  output: string;
  tokensIn?: number;
  tokensOut?: number;
  error?: string;
}

/**
 * Execute a prompt for a user via OpenClaw WebSocket.
 * Mirrors the pattern in src/app/api/chat/route.ts.
 */
export async function executePrompt(
  userId: string,
  prompt: string,
  memories: string
): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const sessionKey = `agent:user:${userId}:main`;
    let output = "";
    let tokensIn = 0;
    let tokensOut = 0;
    let settled = false;
    let timeout: NodeJS.Timeout;

    const settle = (result: ExecutionResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try { ws.close(); } catch {}
      resolve(result);
    };

    timeout = setTimeout(() => {
      settle({ success: false, output, error: "Timeout after 2 minutes" });
    }, OPENCLAW_TIMEOUT_MS);

    const ws = new WebSocket(OPENCLAW_WS_URL);

    ws.on("error", (err) => {
      settle({ success: false, output, error: `WS error: ${err.message}` });
    });

    ws.on("open", () => {
      // Protocol v3: init with sessionKey
      ws.send(JSON.stringify({ type: "init", sessionKey }));
    });

    ws.on("message", (raw) => {
      let msg: any;
      try { msg = JSON.parse(raw.toString()); } catch { return; }

      switch (msg.type) {
        case "ready":
          // Session ready — send the prompt with system context
          const systemPrompt = buildSystemPrompt(memories);
          ws.send(JSON.stringify({
            type: "message",
            content: prompt,
            systemPrompt,
            role: "user",
          }));
          break;

        case "token":
          output += msg.content || "";
          break;

        case "usage":
          tokensIn = msg.inputTokens || 0;
          tokensOut = msg.outputTokens || 0;
          break;

        case "done":
          settle({ success: true, output, tokensIn, tokensOut });
          break;

        case "error":
          settle({ success: false, output, error: msg.message || "OpenClaw error" });
          break;
      }
    });

    ws.on("close", () => {
      if (!settled) {
        settle({ success: output.length > 0, output, error: output.length > 0 ? undefined : "Connection closed" });
      }
    });
  });
}

function buildSystemPrompt(memories: string): string {
  const base = `You are a helpful AI assistant running a scheduled task. 
Complete the user's requested task concisely and accurately.
Today's date: ${new Date().toISOString().slice(0, 10)}.`;

  if (memories) {
    return `${base}\n\n${memories}`;
  }
  return base;
}

/**
 * Fetch user memories for injection into the prompt context.
 */
export async function fetchMemories(userId: string): Promise<string> {
  try {
    const memories = await prisma.agentMemory.findMany({
      where: { userId },
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
      take: 15,
      select: { title: true, content: true, pinned: true },
    });
    if (!memories.length) return "";
    const lines = memories.map((m: any) =>
      `### ${m.pinned ? "📌 " : ""}${m.title}\n${m.content}`
    );
    return `## Personal Knowledge Base\n\n${lines.join("\n\n")}`;
  } catch { return ""; }
}

/**
 * Charge credits for a scheduled task run.
 * Deducts based on token usage at platform pricing.
 */
export async function chargeForRun(
  userId: string,
  taskTitle: string,
  tokensIn: number,
  tokensOut: number
): Promise<{ success: boolean; cost: number }> {
  try {
    // Fixed cost: $0.005 flat fee per run + token cost at Kimi K2.5 pricing
    // Kimi K2.5: ~$0.02/msg = $0.00002 per token approx
    const tokenCost = ((tokensIn + tokensOut) / 1_000_000) * 2.0; // $2/M tokens (10× markup)
    const baseFee = 0.002;
    const cost = Math.max(baseFee, tokenCost + baseFee);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { creditBalance: true, plan: true },
    });
    if (!user) return { success: false, cost };

    const balance = Number(user.creditBalance) || 0;
    if (balance < cost && (user as any).plan !== "trial") {
      return { success: false, cost };
    }

    const newBalance = Math.max(0, balance - cost);
    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { creditBalance: newBalance } }),
      prisma.$executeRaw`
        INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
        VALUES (gen_random_uuid()::text, ${userId}, 'usage', ${-cost}, ${newBalance}, ${"Scheduled task: " + taskTitle}, '{}'::jsonb, NOW())
      `,
    ]);

    return { success: true, cost };
  } catch (err) {
    console.error("[executor] chargeForRun error:", err);
    return { success: false, cost: 0 };
  }
}
