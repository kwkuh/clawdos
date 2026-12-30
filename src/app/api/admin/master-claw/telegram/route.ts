import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/var/openclaw", "clawdos-settings.json");

function getSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) { return {}; }
}
function saveSettings(s: any) {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2));
}

export async function GET() {
  try {
    await requireAdmin();
    const s = getSettings();
    const mc = s?.masterClaw || {};
    let botInfo = null;
    if (mc.botToken) {
      try {
        const r = await fetch("https://api.telegram.org/bot" + mc.botToken + "/getMe");
        const d = await r.json();
        if (d.ok) botInfo = d.result;
      } catch (_e) {}
    }
    return NextResponse.json({
      configured: !!mc.botToken,
      botInfo,
      adminChatId: mc.adminChatId || null,
      webhookUrl: mc.webhookUrl || null,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const botToken = body.botToken;
    const adminChatId = body.adminChatId;
    if (!botToken) return NextResponse.json({ error: "botToken required" }, { status: 400 });
    if (!adminChatId) return NextResponse.json({ error: "adminChatId required" }, { status: 400 });

    const r = await fetch("https://api.telegram.org/bot" + botToken + "/getMe");
    const d = await r.json();
    if (!d.ok) return NextResponse.json({ error: "Invalid bot token" }, { status: 400 });

    const webhookUrl = "https://clawdos.com/api/master-claw/webhook";
    const wr = await fetch("https://api.telegram.org/bot" + botToken + "/setWebhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, allowed_updates: ["message"] }),
    });
    const wd = await wr.json();
    if (!wd.ok) return NextResponse.json({ error: "Webhook failed: " + wd.description }, { status: 500 });

    const settings = getSettings();
    settings.masterClaw = {
      botToken,
      adminChatId: String(adminChatId),
      botUsername: d.result.username,
      webhookUrl,
    };
    saveSettings(settings);

    return NextResponse.json({
      ok: true,
      botInfo: d.result,
      webhookUrl,
      message: "@" + d.result.username + " connected as Master Claw bot!",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
