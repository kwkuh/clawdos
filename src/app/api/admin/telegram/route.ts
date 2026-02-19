import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { readFileSync, writeFileSync, existsSync } from "fs";

const SETTINGS_PATH = "/root/.openclaw/jarvis-settings.json";
const OPENCLAW_PATH = "/root/.openclaw/openclaw.json";

function readSettings() {
  try { return JSON.parse(readFileSync(SETTINGS_PATH, "utf8")); } catch { return {}; }
}
function readOpenClaw() {
  try { return JSON.parse(readFileSync(OPENCLAW_PATH, "utf8")); } catch { return {}; }
}

export async function GET() {
  try {
    await requireAdmin();
    const oc = readOpenClaw();
    const tg = oc?.channels?.telegram || {};
    const botToken = tg.botToken || "";
    const configured = !!botToken;

    let botInfo = null;
    let botUsername = "";
    if (configured) {
      try {
        const r = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
        const d = await r.json();
        if (d.ok) {
          botInfo = d.result;
          botUsername = d.result.username;
        }
      } catch {}
    }

    // Count users with telegram linked
    const { db } = await import("@/lib/db");
    const linkedUsers = await db.user.count({ where: { telegramChatId: { not: null } } });

    return NextResponse.json({
      configured,
      mode: "openclaw-native",
      description: "Telegram is handled natively by OpenClaw. No webhook needed — uses long polling.",
      botToken: botToken ? botToken.slice(0, 8) + "..." + botToken.slice(-4) : "",
      botUsername,
      botInfo,
      linkedUsers,
      botLink: botUsername ? `https://t.me/${botUsername}` : null,
      dmPolicy: tg.dmPolicy || "open",
      streamMode: tg.streamMode || "partial",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { action, botToken } = body;

    if (action === "save" && botToken) {
      // Update openclaw.json with new bot token
      const oc = readOpenClaw();
      if (!oc.channels) oc.channels = {};
      if (!oc.channels.telegram) oc.channels.telegram = {};
      oc.channels.telegram.botToken = botToken;
      oc.channels.telegram.dmPolicy = "open";
      oc.channels.telegram.allowFrom = ["*"];
      oc.channels.telegram.groupPolicy = "allowlist";
      oc.channels.telegram.streamMode = "partial";
      writeFileSync(OPENCLAW_PATH, JSON.stringify(oc, null, 2));

      // Also save to settings
      const settings = readSettings();
      if (!settings.telegram) settings.telegram = {};
      settings.telegram.botToken = botToken;
      settings.telegram.enabled = true;
      writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));

      // Restart OpenClaw to pick up new token
      const { execSync } = await import("child_process");
      try { execSync("docker restart jarvis-openclaw 2>/dev/null", { timeout: 10000 }); } catch {}

      return NextResponse.json({ ok: true, message: "Bot token saved. OpenClaw restarting with new Telegram config..." });
    }

    if (action === "test") {
      const oc = readOpenClaw();
      const token = oc?.channels?.telegram?.botToken;
      if (!token) return NextResponse.json({ error: "No bot token configured" }, { status: 400 });
      const r = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const d = await r.json();
      return NextResponse.json({ ok: d.ok, botInfo: d.result, error: d.description });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
