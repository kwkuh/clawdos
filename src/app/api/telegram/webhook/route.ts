import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { sendTelegramMessage, sendTypingAction, getBotToken } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function generateTitle(message: string): string {
  const clean = message.replace(/\n/g, " ").trim();
  if (clean.length <= 40) return clean;
  const words = clean.split(" ");
  let title = "";
  for (const w of words) { if ((title + " " + w).length > 40) break; title += (title ? " " : "") + w; }
  return title + "...";
}

export async function POST(req: NextRequest) {
  try {
    const token = getBotToken();
    if (!token) return NextResponse.json({ ok: true });

    const update = await req.json();
    const msg = update.message;
    if (!msg || !msg.text || !msg.chat) return NextResponse.json({ ok: true });

    const chatId = String(msg.chat.id);
    const text = msg.text.trim();
    const username = msg.from?.username || "";

    // /start
    if (text === "/start") {
      const existing = await db.user.findFirst({ where: { telegramChatId: chatId } });
      if (existing) {
        await sendTelegramMessage(chatId, "✅ Already connected as *" + (existing.name || existing.email) + "*\n\nJust send a message to chat with your AI agent!");
        return NextResponse.json({ ok: true });
      }
      await sendTelegramMessage(chatId,
        "🤖 *Welcome to Jarvis.md!*\n\n" +
        "To connect your account:\n" +
        "1. Go to jarvis.md → Connections\n" +
        "2. Click Connect Telegram\n" +
        "3. Copy the 6-digit code\n" +
        "4. Send it here: `/link CODE`"
      );
      return NextResponse.json({ ok: true });
    }

    // /link CODE
    if (text.startsWith("/link ")) {
      const code = text.replace("/link ", "").trim().toUpperCase();
      if (!code || code.length < 4) {
        await sendTelegramMessage(chatId, "❌ Invalid code. Get one from jarvis.md → Connections.");
        return NextResponse.json({ ok: true });
      }
      const user = await db.user.findFirst({ where: { telegramLinkCode: code } });
      if (!user) {
        await sendTelegramMessage(chatId, "❌ Code not found or expired. Generate a new one.");
        return NextResponse.json({ ok: true });
      }
      const existingLink = await db.user.findFirst({ where: { telegramChatId: chatId } });
      if (existingLink && existingLink.id !== user.id) {
        await sendTelegramMessage(chatId, "⚠️ This Telegram is already linked to another account.");
        return NextResponse.json({ ok: true });
      }
      await db.user.update({
        where: { id: user.id },
        data: { telegramChatId: chatId, telegramUsername: username || null, telegramLinkCode: null, telegramLinkedAt: new Date() },
      });
      await sendTelegramMessage(chatId,
        "✅ *Connected!* Linked to *" + (user.name || user.email) + "*\n\n" +
        "Chat with your AI agent directly here!\n\n" +
        "Commands:\n/new — Start new conversation\n/status — Account info\n/unlink — Disconnect"
      );
      return NextResponse.json({ ok: true });
    }

    // /unlink
    if (text === "/unlink") {
      const user = await db.user.findFirst({ where: { telegramChatId: chatId } });
      if (!user) { await sendTelegramMessage(chatId, "Not linked."); return NextResponse.json({ ok: true }); }
      await db.user.update({ where: { id: user.id }, data: { telegramChatId: null, telegramUsername: null, telegramLinkedAt: null } });
      await sendTelegramMessage(chatId, "✅ Disconnected. Chat history preserved on web.");
      return NextResponse.json({ ok: true });
    }

    // /new
    if (text === "/new") {
      const user = await db.user.findFirst({ where: { telegramChatId: chatId } });
      if (!user) { await sendTelegramMessage(chatId, "Not linked. Send /start"); return NextResponse.json({ ok: true }); }
      const conv = await db.conversation.create({ data: { userId: user.id, title: "New Chat" } });
      await sendTelegramMessage(chatId, "🆕 New conversation started! Send your message.");
      return NextResponse.json({ ok: true });
    }

    // /status
    if (text === "/status") {
      const user = await db.user.findFirst({ where: { telegramChatId: chatId } });
      if (!user) { await sendTelegramMessage(chatId, "Not linked. Send /start"); return NextResponse.json({ ok: true }); }
      const convCount = await db.conversation.count({ where: { userId: user.id } });
      const msgCount = await db.message.count({ where: { userId: user.id } });
      await sendTelegramMessage(chatId,
        "📊 *Account Status*\n\n" +
        "Name: " + (user.name || "—") + "\n" +
        "Tier: " + user.tier + "\n" +
        "Tokens: " + (user.tokensUsed || 0).toLocaleString() + "\n" +
        "Conversations: " + convCount + "\nMessages: " + msgCount
      );
      return NextResponse.json({ ok: true });
    }

    // === CHAT ===
    const user = await db.user.findFirst({ where: { telegramChatId: chatId } });
    if (!user) {
      await sendTelegramMessage(chatId, "🔗 Not connected. Send /start for setup.");
      return NextResponse.json({ ok: true });
    }
    if ((user as any).suspended) {
      await sendTelegramMessage(chatId, "⚠️ Account suspended.");
      return NextResponse.json({ ok: true });
    }

    await sendTypingAction(chatId);

    // Get most recent conversation or create new
    let conv = await db.conversation.findFirst({
      where: { userId: user.id, archived: false },
      orderBy: { updatedAt: "desc" },
    });
    let isNew = false;
    if (!conv) {
      conv = await db.conversation.create({ data: { userId: user.id, title: generateTitle(text) } });
      isNew = true;
    }

    // Save user message
    await db.message.create({
      data: { conversationId: conv.id, userId: user.id, role: "user", content: text, source: "telegram" },
    });
    if (!isNew && conv.title === "New Chat") {
      await db.conversation.update({ where: { id: conv.id }, data: { title: generateTitle(text) } });
    }

    // Send to OpenClaw
    const client = getOpenClawClient();
    const ocSessionId = "agent:conv:" + conv.id + ":main";
    let fullResponse = "";

    try {
      await client.sendMessage({
        sessionId: ocSessionId,
        message: text,
        onChunk: (chunk: string) => { fullResponse += chunk; },
        onThinking: () => {},
        onDone: async () => {
          try {
            if (fullResponse) {
              await db.message.create({
                data: { conversationId: conv!.id, userId: user.id, role: "assistant", content: fullResponse, source: "telegram" },
              });
              await db.conversation.update({ where: { id: conv!.id }, data: { updatedAt: new Date() } });
              const tokensEst = Math.ceil((text.length + fullResponse.length) / 4);
              await db.user.update({ where: { id: user.id }, data: { tokensUsed: { increment: tokensEst } } });
            }
            await sendTelegramMessage(chatId, fullResponse || "_(empty response)_");
          } catch (e) {
            console.error("[telegram] save error:", e);
            await sendTelegramMessage(chatId, "⚠️ Error sending response.").catch(() => {});
          }
        },
        onError: async (error: string) => {
          await sendTelegramMessage(chatId, "⚠️ Error: " + error).catch(() => {});
        },
      });
    } catch (err: any) {
      await sendTelegramMessage(chatId, "⚠️ Failed to process. Try again later.").catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("[telegram webhook]", error);
    return NextResponse.json({ ok: true });
  }
}
