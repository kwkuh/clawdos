import { NextRequest, NextResponse } from "next/server";
import { getOpenClawClient } from "@/lib/openclaw/client";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_PATH = path.join(OPENCLAW_DIR, "jarvis-settings.json");
const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
const SESSION_KEY = "agent:admin:master-claw:main";

function getSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) { return {}; }
}

function getMasterClawConfig() {
  const s = getSettings();
  return s?.masterClaw || {};
}

// Load Master Claw SOUL.md  -  the master system prompt with full platform context
function getMasterClawSoul(): string {
  const soulPath = path.join(OPENCLAW_DIR, "workspace", "SOUL.md");
  try {
    if (fs.existsSync(soulPath)) {
      return fs.readFileSync(soulPath, "utf8");
    }
  } catch (_e) {}
  // Fallback if SOUL.md is missing
  return [
    "# Master Claw  -  Jarvis.md Admin Agent",
    "",
    "You are **Master Claw**, the supreme admin agent for Jarvis.md.",
    "You have full context about the platform: architecture, users, billing, containers, deployments.",
    "You speak to the platform owner/admin. Be direct, technical, and helpful.",
    "If you lack specific real-time data, say so and suggest checking the admin dashboard.",
  ].join("\n");
}

async function sendTg(chatId: number, text: string, token: string) {
  const chunks = text.match(/[\s\S]{1,4096}/g) || [text];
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
  });
}

export async function POST(req: NextRequest) {
  try {
    const config = getMasterClawConfig();
    const botToken = config.botToken;
    if (!botToken) return NextResponse.json({ ok: false, error: "Master Claw bot not configured" });

    const body = await req.json();
    const msg = body.message;
    if (!msg?.text || !msg?.chat?.id) return NextResponse.json({ ok: true });

    const chatId = msg.chat.id;
    const text = msg.text;

    // ADMIN-ONLY: only respond to the configured admin chatId
    const adminChatId = config.adminChatId || "";
    if (String(chatId) !== String(adminChatId)) {
      await sendTg(chatId, "Access denied. This bot is private.", botToken);
      return NextResponse.json({ ok: true });
    }

    // Handle commands
    if (text === "/start") {
      await sendTg(chatId, "Master Claw Online\n\nI'm your dedicated admin agent for Jarvis.md. I have full platform context  -  server, containers, users, billing, everything.\n\nJust message me anything.", botToken);
      return NextResponse.json({ ok: true });
    }

    if (text === "/status") {
      try {
        const orchUrl = process.env.ORCHESTRATOR_URL || "http://jarvis-orchestrator:3001";
        const metricsRes = await fetch(`${orchUrl}/metrics`);
        const metrics = await metricsRes.json();
        const containers = metrics.containers || [];
        const running = containers.filter((c: any) => c.state === "running").length;
        const total = containers.length;
        const sys = metrics.system || {};
        let status = `System Status\n\n`;
        status += `Containers: ${running}/${total} running\n`;
        status += `Memory: ${sys.memUsed} / ${sys.memTotal}\n`;
        status += `Disk: ${sys.diskUsed} / ${sys.diskTotal} (${sys.diskPct})\n`;
        status += `CPU Load: ${(sys.cpuLoad || []).map((l: number) => l.toFixed(2)).join(", ")}\n`;
        status += `Uptime: ${sys.uptime}\n\n`;
        containers.forEach((c: any) => {
          const icon = c.state === "running" ? "[OK]" : "[DOWN]";
          status += `${icon} ${c.name}: ${c.cpu} CPU, ${c.mem}\n`;
        });
        await sendTg(chatId, status, botToken);
      } catch (e: any) {
        await sendTg(chatId, `Failed to fetch metrics: ${e.message}`, botToken);
      }
      return NextResponse.json({ ok: true });
    }

    if (text === "/help") {
      await sendTg(chatId, "Master Claw Commands\n\n/start  -  Welcome\n/status  -  Server & container status\n/help  -  This message\n\nOr just send any message to chat with the AI.", botToken);
      return NextResponse.json({ ok: true });
    }

    // Route to OpenClaw with Master Claw session + SOUL.md system prompt
    await sendTyping(chatId, botToken);

    try {
      const client = getOpenClawClient();
      const systemPrompt = getMasterClawSoul();
      let reply = "";

      await client.sendMessage({
        sessionKey: SESSION_KEY,
        message: text,
        systemPrompt,  // <-- THIS WAS MISSING  -  injects full platform context every call
        idempotencyKey: `mc-${chatId}-${Date.now()}`,
        onChunk: (c: string) => { reply += c; },
      });

      await sendTg(chatId, reply || "...", botToken);
    } catch (e: any) {
      console.error("[MasterClaw Telegram]", e);
      await sendTg(chatId, `Error: ${e.message}`, botToken);
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("[MasterClaw Webhook]", e);
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
