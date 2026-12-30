import { NextRequest, NextResponse } from "next/server";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/var/openclaw", "clawdos-settings.json");
const ADMIN_EMAILS = [process.env.SUPER_ADMIN_EMAIL || "admin@clawdos.com"];
const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";

function getSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) { return {}; }
}

async function sendTg(chatId: number, text: string, token: string) {
  const chunks = text.match(/[\s\S]{1,4000}/g) || [text];
  for (const chunk of chunks) {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: chunk, parse_mode: "Markdown" }),
    });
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
    const body = await req.json();
    const msg = body.message;
    if (!msg?.text || !msg?.chat?.id) return NextResponse.json({ ok: true });

    const chatId = msg.chat.id;
    const text = msg.text.trim();
    const username = msg.from?.username || "";
    const settings = getSettings();
    const botToken = settings?.masterClaw?.botToken;
    if (!botToken) return NextResponse.json({ ok: true });

    // Admin check: only respond to linked admin accounts
    const adminUser = await db.user.findFirst({
      where: {
        email: { in: ADMIN_EMAILS },
        telegramChatId: String(chatId),
      },
    });

    if (!adminUser) {
      // Check if this admin just hasn't linked yet  -  allow /link
      if (text.startsWith("/link ")) {
        const code = text.replace("/link ", "").trim().toUpperCase();
        const user = await db.user.findFirst({ where: { telegramLinkCode: code, email: { in: ADMIN_EMAILS } } });
        if (user) {
          await db.user.update({
            where: { id: user.id },
            data: { telegramChatId: String(chatId), telegramUsername: username, telegramLinkedAt: new Date(), telegramLinkCode: null },
          });
          await sendTg(chatId, " *Master Claw linked!*\n\nYou now have direct admin access via Telegram. Send any message to talk to Master Claw.", botToken);
          return NextResponse.json({ ok: true });
        }
        await sendTg(chatId, "Invalid or expired code.", botToken);
        return NextResponse.json({ ok: true });
      }

      if (text === "/start") {
        await sendTg(chatId, " *Master Claw  -  Admin Bot*\n\nThis bot is restricted to the platform admin.\n\nIf you\'re the admin, link your account:\n1. Go to clawdos.com/connections\n2. Generate a link code\n3. Send `/link CODE` here", botToken);
        return NextResponse.json({ ok: true });
      }

      // Not admin  -  ignore
      await sendTg(chatId, " Access denied. This bot is admin-only.", botToken);
      return NextResponse.json({ ok: true });
    }

    // Admin commands
    if (text === "/start") {
      await sendTg(chatId, " *Master Claw Online*\n\nI\'m your ClawdOS platform admin AI. Ask me anything about the server, users, or platform.\n\nCommands:\n/status  -  Server overview\n/containers  -  Container status\n/users  -  User stats\n/help  -  All commands", botToken);
      return NextResponse.json({ ok: true });
    }

    if (text === "/status" || text === "/containers" || text === "/users") {
      await sendTyping(chatId, botToken);
      try {
        const metricsRes = await fetch("http://clawdos-orchestrator:3001/metrics", { signal: AbortSignal.timeout(5000) });
        const metrics = metricsRes.ok ? await metricsRes.json() : null;
        const userCount = await db.user.count();
        const msgCount = await db.message.count();

        if (text === "/status") {
          const lines = [
            " *ClawdOS Status*",
            "",
            ` Users: ${userCount}`,
            ` Messages: ${msgCount}`,
            ` Containers: ${metrics?.containers?.length || "?"}`,
            ` Memory: ${metrics?.system?.memUsed || "?"}/${metrics?.system?.memTotal || "?"}`,
            ` Disk: ${metrics?.system?.diskUsed || "?"}/${metrics?.system?.diskTotal || "?"}`,
          ];
          await sendTg(chatId, lines.join("\n"), botToken);
        } else if (text === "/containers") {
          const containers = metrics?.containers || [];
          const lines = [" *Containers*", ""];
          for (const c of containers) {
            const icon = c.status?.toLowerCase().includes("up") ? "" : "";
            lines.push(`${icon} *${c.name}*  -  ${c.status} | ${c.mem || "-"} | ${c.cpu || "-"}`);
          }
          await sendTg(chatId, lines.join("\n"), botToken);
        } else {
          const users = await db.user.findMany({ select: { name: true, email: true, plan: true, trialMessagesUsed: true }, take: 20 });
          const lines = [" *Users*", ""];
          for (const u of users) {
            lines.push(`* ${u.name || "?"} (${u.email})  -  ${(u as any).plan || "trial"} | ${(u as any).trialMessagesUsed || 0} msgs`);
          }
          await sendTg(chatId, lines.join("\n"), botToken);
        }
        return NextResponse.json({ ok: true });
      } catch (e: any) {
        await sendTg(chatId, `Error: ${e.message}`, botToken);
        return NextResponse.json({ ok: true });
      }
    }

    if (text === "/help") {
      await sendTg(chatId, " *Master Claw Commands*\n\n/status  -  Server overview\n/containers  -  Container status\n/users  -  User list\n/help  -  This message\n\nOr just chat naturally  -  I\'ll use my full AI to help.", botToken);
      return NextResponse.json({ ok: true });
    }

    if (text === "/unlink") {
      await db.user.update({ where: { id: adminUser.id }, data: { telegramChatId: null, telegramUsername: null, telegramLinkedAt: null } });
      await sendTg(chatId, "Unlinked. Send /link CODE to reconnect.", botToken);
      return NextResponse.json({ ok: true });
    }

    // Regular message  -  route to OpenClaw Master Claw session
    await sendTyping(chatId, botToken);
    try {
      const client = getOpenClawClient(GATEWAY_URL);
      let reply = "";
      await client.sendMessage({
        sessionKey: "agent:admin:master-claw:main",
        message: text,
        idempotencyKey: `mc-tg-${chatId}-${Date.now()}`,
        onChunk: (c: string) => { reply += c; },
      });
      await sendTg(chatId, reply || "No response from Master Claw", botToken);
    } catch (e: any) {
      await sendTg(chatId, `Master Claw error: ${e.message}`, botToken);
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
