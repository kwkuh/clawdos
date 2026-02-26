import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { deductCredits, calculateMessageCost } from "@/lib/credits";
import { checkRateLimit } from "@/lib/rate-limit";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/var/openclaw", "jarvis-settings.json");
const MAX_TG_MSG_LENGTH = 4000;

function getSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) { return {}; } }

async function sendTelegramMessage(chatId: number, text: string, token: string) {
  const chunks = text.match(/[\s\S]{1,4096}/g) || [text];
  for (const chunk of chunks) {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: chunk, parse_mode: "Markdown" }),
    }).catch(() => {});
  }
}

async function sendTyping(chatId: number, token: string) {
  await fetch(`https://api.telegram.org/bot${token}/sendChatAction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, action: "typing" }),
  }).catch(() => {});
}

function getUserSystemPrompt(userId: string, userName: string): string {
  const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
  const sessionKey = `agent:user:${userId}:main`;
  const userSoulPath = path.join(OPENCLAW_DIR, "workspace", "users", userId, "SOUL.md");
  const sessionSoulPath = path.join(OPENCLAW_DIR, "workspace", "sessions", sessionKey, "SOUL.md");

  let soul = "";
  try {
    if (fs.existsSync(userSoulPath)) {
      soul = fs.readFileSync(userSoulPath, "utf8");
    }
  } catch (_e) {}

  // Mirror soul to session-scoped path so OpenClaw picks up correct per-user context
  if (soul) {
    try {
      fs.mkdirSync(path.dirname(sessionSoulPath), { recursive: true });
      fs.writeFileSync(sessionSoulPath, soul, "utf8");
    } catch (_e) {}
  }

  const isolationHeader = `=== ACTIVE USER SESSION ===
UserId: ${userId}
UserName: ${userName}
PRIVACY ENFORCEMENT: You are exclusively serving ${userName}. Any memories, preferences, or context not in this prompt DO NOT belong to this user and must be completely ignored.
===========================`;

  return isolationHeader + (soul ? "\n\n" + soul : "");
}

export async function POST(req: NextRequest) {
  try {
    const settings = getSettings();
    const botToken = settings?.telegram?.botToken;
    if (!botToken) return NextResponse.json({ ok: false });

    // ── Verify Telegram webhook secret token (set via setWebhook secret_token param) ──
    const secretToken = settings?.telegram?.webhookSecret;
    if (secretToken) {
      const incoming = req.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (incoming !== secretToken) {
        console.warn("[Telegram webhook] Invalid secret token");
        return NextResponse.json({ ok: false }, { status: 403 });
      }
    }

    const update = await req.json();
    const msg = update.message || update.edited_message;
    if (!msg) return NextResponse.json({ ok: true });

    const chatId = msg.chat.id;
    const text = (msg.text || "").trim().slice(0, MAX_TG_MSG_LENGTH);
    const username = msg.from?.username || "";

    // === /start ===
    if (text === "/start" || text.startsWith("/start ")) {
      await sendTelegramMessage(chatId, `🦞 *Welcome to Jarvis.md!*

To chat with your AI agent, you need to link your Jarvis.md account first.

*How to link:*
1. Go to [jarvis.md/connections](https://jarvis.md/connections)
2. Click "Connect Telegram"
3. Copy the verification code
4. Send it here: \`/link YOUR_CODE\`

Your agent is private  -  no code, no access.`, botToken);
      return NextResponse.json({ ok: true });
    }

    // === /link CODE ===
    if (text.startsWith("/link ")) {
      const code = text.split(" ")[1]?.toUpperCase().trim();
      if (!code) { await sendTelegramMessage(chatId, "Usage: `/link YOUR_CODE`\nGet your code from jarvis.md/connections", botToken); return NextResponse.json({ ok: true }); }
      const user = await db.user.findFirst({ where: { telegramLinkCode: code } });
      if (!user) { await sendTelegramMessage(chatId, "❌ Invalid or expired code. Get a new one from jarvis.md/connections", botToken); return NextResponse.json({ ok: true }); }
      await db.user.update({ where: { id: user.id }, data: { telegramChatId: String(chatId), telegramUsername: username, telegramLinkedAt: new Date(), telegramLinkCode: null } });
      const agentName = (user as any).agentName || "Jarvis";
      await sendTelegramMessage(chatId, `✅ *Linked!* Your Telegram is now connected to your Jarvis.md account.

Say hi to *${agentName}*  -  your private AI agent is ready.`, botToken);
      return NextResponse.json({ ok: true });
    }

    // === /unlink ===
    if (text === "/unlink") {
      const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });
      if (user) { await db.user.update({ where: { id: user.id }, data: { telegramChatId: null, telegramUsername: null, telegramLinkedAt: null } }); }
      await sendTelegramMessage(chatId, "Your Telegram has been unlinked from Jarvis.md.", botToken);
      return NextResponse.json({ ok: true });
    }

    // === /new ===
    if (text === "/new") {
      const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });
      if (user) {
        const conv = await db.conversation.create({ data: { title: "Telegram Chat", userId: user.id } });
        await sendTelegramMessage(chatId, `✅ Started a new conversation! ID: ${conv.id.slice(-6)}`, botToken);
      } else { await sendTelegramMessage(chatId, "Not linked. Send `/link CODE` to connect your account.", botToken); }
      return NextResponse.json({ ok: true });
    }

    // === /status ===
    if (text === "/status") {
      const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });
      if (!user) { await sendTelegramMessage(chatId, "Not linked. Send `/link CODE` to connect your account.", botToken); return NextResponse.json({ ok: true }); }
      const agentName = (user as any).agentName || "Jarvis";
      await sendTelegramMessage(chatId, `*${agentName}* * ${user.name}
*Plan:* ${(user as any).plan || "trial"}
*Balance:* $${Number((user as any).creditBalance || 0).toFixed(2)}
*Messages:* ${(user as any).trialMessagesUsed || 0}/${(user as any).trialMessagesLimit || 0}`, botToken);
      return NextResponse.json({ ok: true });
    }

    // === Regular message  -  LINKED USERS ONLY ===
    if (!text || text.startsWith("/")) return NextResponse.json({ ok: true });

    const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });

    if (!user) {
      await sendTelegramMessage(chatId,
        `🔒 *This agent is private.*

Link your Jarvis.md account to continue:
1. Go to jarvis.md/connections
2. Get your verification code
3. Send \`/link YOUR_CODE\` here`,
        botToken
      );
      return NextResponse.json({ ok: true });
    }

    // ── Rate limit: 20 Telegram messages per minute per user ──
    const rl = await checkRateLimit(`tg:user:${user.id}`, { limit: 20, window: 60 });
    if (!rl.ok) {
      await sendTelegramMessage(chatId, `⏱ Too many messages. Please wait ${rl.retryAfter}s.`, botToken);
      return NextResponse.json({ ok: true });
    }

    if (user.suspended) { await sendTelegramMessage(chatId, "Your account is suspended. Contact support.", botToken); return NextResponse.json({ ok: true }); }

    const plan = (user as any).plan || "trial";
    const trialUsed = (user as any).trialMessagesUsed || 0;
    const trialLimit = (user as any).trialMessagesLimit || 0;
    const balance = Number((user as any).creditBalance) || 0;
    if (plan === "trial" && trialLimit === 0) { await sendTelegramMessage(chatId, "No trial active. Visit jarvis.md/billing to redeem a code or choose a plan.", botToken); return NextResponse.json({ ok: true }); }
    if (plan === "trial" && trialUsed >= trialLimit) { await sendTelegramMessage(chatId, "Your trial messages are used up. Upgrade at jarvis.md/billing", botToken); return NextResponse.json({ ok: true }); }
    if (plan !== "trial" && balance < 0.001) { await sendTelegramMessage(chatId, "Insufficient credits. Top up at jarvis.md/billing", botToken); return NextResponse.json({ ok: true }); }

    let conv = await db.conversation.findFirst({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
    if (!conv) conv = await db.conversation.create({ data: { title: text.slice(0, 50), userId: user.id } });

    await db.message.create({ data: { conversationId: conv.id, userId: user.id, role: "user", content: text, source: "telegram" } });
    await sendTyping(chatId, botToken);

    try {
      const gwUrl = (user as any).containerWsUrl || process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
      const client = getOpenClawClient(gwUrl);
      let reply = "";
      const userName = (user as any).name || (user as any).email?.split('@')[0] || 'User';
      const systemPrompt = getUserSystemPrompt(user.id, userName);

      await client.sendMessage({
        sessionKey: `agent:user:${user.id}:main`,
        message: text,
        systemPrompt,
        idempotencyKey: `tg-${chatId}-${Date.now()}`,
        onChunk: (c: string) => { reply += c; },
      });

      const inputTokens = Math.ceil(text.length / 4);
      const outputTokens = Math.ceil(reply.length / 4);
      const costInfo = await calculateMessageCost("moonshotai/kimi-k2.5", inputTokens, outputTokens, plan, false);
      if (plan === "trial") {
        await db.$executeRaw`UPDATE "User" SET "trialMessagesUsed" = "trialMessagesUsed" + 1 WHERE "id" = ${user.id}`;
      } else {
        await deductCredits(user.id, costInfo.totalCost, "Telegram chat", { model: "moonshotai/kimi-k2.5", inputTokens, outputTokens });
      }
      await db.message.create({ data: { conversationId: conv.id, userId: user.id, role: "assistant", content: reply, source: "telegram" } });
      await db.conversation.update({ where: { id: conv.id }, data: { updatedAt: new Date() } });
      await sendTelegramMessage(chatId, reply || "...", botToken);
    } catch (e: any) {
      await sendTelegramMessage(chatId, "Sorry, I\'m having trouble connecting. Please try again.", botToken);
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("[Telegram webhook]", e);
    return NextResponse.json({ ok: true });
  }
}
