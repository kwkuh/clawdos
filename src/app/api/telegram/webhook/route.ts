import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { deductCredits, calculateMessageCost } from "@/lib/credits";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/root/.openclaw", "jarvis-settings.json");
function getSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch { return {}; } }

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

export async function POST(req: NextRequest) {
  try {
    const settings = getSettings();
    const botToken = settings?.telegram?.botToken;
    if (!botToken) return NextResponse.json({ ok: false });

    const update = await req.json();
    const msg = update.message || update.edited_message;
    if (!msg) return NextResponse.json({ ok: true });

    const chatId = msg.chat.id;
    const text = msg.text || "";
    const username = msg.from?.username || "";

    // === /start ===
    if (text === "/start" || text.startsWith("/start ")) {
      await sendTelegramMessage(chatId, `*Welcome to Jarvis.md!* 🦞\n\nI\'m Jarvis, your AI agent.\n\n*To link your Jarvis.md account:*\n1. Go to jarvis.md/connections\n2. Click "Connect Telegram"\n3. Send the code here: \`/link YOUR_CODE\`\n\nOr just start chatting — I\'ll create a guest session for you!`, botToken);
      return NextResponse.json({ ok: true });
    }

    // === /link CODE ===
    if (text.startsWith("/link ")) {
      const code = text.split(" ")[1]?.toUpperCase().trim();
      if (!code) { await sendTelegramMessage(chatId, "Usage: /link YOUR_CODE\nGet your code from jarvis.md/connections", botToken); return NextResponse.json({ ok: true }); }

      const user = await db.user.findFirst({ where: { telegramLinkCode: code } });
      if (!user) { await sendTelegramMessage(chatId, "Invalid or expired code. Get a new one from jarvis.md/connections", botToken); return NextResponse.json({ ok: true }); }

      await db.user.update({ where: { id: user.id }, data: { telegramChatId: String(chatId), telegramUsername: username, telegramLinkedAt: new Date(), telegramLinkCode: null } });
      await sendTelegramMessage(chatId, `✅ *Linked!* Your Telegram is now connected to your Jarvis.md account.\n\nYou can now chat with your AI agent directly here. Your conversations sync with your web dashboard.`, botToken);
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
      }
      return NextResponse.json({ ok: true });
    }

    // === /status ===
    if (text === "/status") {
      const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });
      if (!user) { await sendTelegramMessage(chatId, "Not linked. Send /link CODE to connect your account.", botToken); return NextResponse.json({ ok: true }); }
      await sendTelegramMessage(chatId, `*Account:* ${user.name}\n*Plan:* ${user.plan || "trial"}\n*Balance:* $${Number(user.creditBalance || 0).toFixed(2)}\n*Messages:* ${user.trialMessagesUsed || 0}/${user.trialLimit || 50}`, botToken);
      return NextResponse.json({ ok: true });
    }

    // === Regular message ===
    if (!text || text.startsWith("/")) return NextResponse.json({ ok: true });

    // Find user by chatId, fallback to guest session
    const user = await db.user.findFirst({ where: { telegramChatId: String(chatId) } });

    if (!user) {
      // Guest mode — respond without tracking
      await sendTyping(chatId, botToken);
      try {
        const gwUrl = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
        const client = getOpenClawClient(gwUrl);
        let reply = "";
        await client.sendMessage({ sessionKey: `agent:tg:${chatId}:main`, message: text, idempotencyKey: `tg-${chatId}-${Date.now()}`, onChunk: (c: string) => { reply += c; } });
        await sendTelegramMessage(chatId, reply || "...", botToken);
      } catch {
        await sendTelegramMessage(chatId, "Sorry, I\'m having trouble connecting. Please try again.", botToken);
      }
      return NextResponse.json({ ok: true });
    }

    // Linked user — with credit tracking
    if (user.suspended) { await sendTelegramMessage(chatId, "Your account is suspended. Contact support.", botToken); return NextResponse.json({ ok: true }); }

    const plan = (user as any).plan || "trial";
    const trialUsed = (user as any).trialMessagesUsed || 0;
    const trialLimit = (user as any).trialMessagesLimit || 50;
    const balance = Number((user as any).creditBalance) || 0;
    if (plan === "trial" && trialUsed >= trialLimit) { await sendTelegramMessage(chatId, "Your 50 trial messages are used up. Upgrade at jarvis.md/billing", botToken); return NextResponse.json({ ok: true }); }
    if (plan !== "trial" && balance < 0.001) { await sendTelegramMessage(chatId, "Insufficient credits. Top up at jarvis.md/billing", botToken); return NextResponse.json({ ok: true }); }

    // Get or create active conversation
    let conv = await db.conversation.findFirst({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
    if (!conv) conv = await db.conversation.create({ data: { title: text.slice(0, 50), userId: user.id } });

    // Save user message
    await db.message.create({ data: { conversationId: conv.id, userId: user.id, role: "user", content: text, source: "telegram" } });
    await sendTyping(chatId, botToken);

    // Send to OpenClaw
    try {
      const gwUrl = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
      const client = getOpenClawClient(gwUrl);
      let reply = "";
      await client.sendMessage({
        sessionKey: `agent:conv:${conv.id}:main`,
        message: text,
        idempotencyKey: `tg-${chatId}-${Date.now()}`,
        onChunk: (c: string) => { reply += c; },

      });

      // Save assistant message + deduct credits
      const inputTokens = Math.ceil(text.length / 4);
      const outputTokens = Math.ceil(reply.length / 4);
      const costInfo = await calculateMessageCost("moonshotai/kimi-k2.5", inputTokens, outputTokens, plan, false);
      if (plan === "trial") {
        await db.$executeRaw\`UPDATE "User" SET "trialMessagesUsed" = "trialMessagesUsed" + 1 WHERE "id" = \${user.id}\`;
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
    return NextResponse.json({ ok: true }); // Always 200 to Telegram
  }
}