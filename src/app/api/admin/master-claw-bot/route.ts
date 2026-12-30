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
    const mc = s.masterClaw || {};
    let botInfo = null;
    if (mc.botToken) {
      try {
        const r = await fetch(`https://api.telegram.org/bot${mc.botToken}/getMe`);
        const d = await r.json();
        if (d.ok) botInfo = d.result;
      } catch (_e) {}
    }
    return NextResponse.json({
      configured: !!mc.botToken,
      tokenMasked: mc.botToken ? mc.botToken.slice(0, 10) + "..." : "",
      botInfo,
      webhookUrl: mc.webhookUrl || null,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { botToken } = await req.json();
    if (!botToken) return NextResponse.json({ error: "Bot token required" }, { status: 400 });

    // Verify token
    const meRes = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
    const me = await meRes.json();
    if (!me.ok) return NextResponse.json({ error: "Invalid bot token" }, { status: 400 });

    // Set webhook
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://clawdos.com"}/api/telegram/master-claw`;
    const whRes = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, allowed_updates: ["message", "edited_message"] }),
    });
    const wh = await whRes.json();

    // Save
    const s = getSettings();
    s.masterClaw = { botToken, botUsername: me.result.username, webhookUrl, enabled: true };
    saveSettings(s);

    return NextResponse.json({
      ok: true,
      botInfo: me.result,
      webhookUrl,
      message: `@${me.result.username} connected as Master Claw bot!`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
