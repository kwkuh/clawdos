import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/root/.openclaw", "clawdos-settings.json");

export async function GET() {
  try {
    await requireAdmin();
    let settings: any = {};
    try { settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) {}
    const tg = settings?.telegram || {};

    let botInfo = null, webhookInfo = null;
    if (tg.botToken) {
      try {
        const [biRes, whRes] = await Promise.all([
          fetch(`https://api.telegram.org/bot${tg.botToken}/getMe`),
          fetch(`https://api.telegram.org/bot${tg.botToken}/getWebhookInfo`),
        ]);
        const biData = await biRes.json();
        const whData = await whRes.json();
        if (biData.ok) botInfo = biData.result;
        if (whData.ok) webhookInfo = whData.result;
      } catch (_e) {}
    }

    const linkedUsers = await db.user.count({ where: { telegramChatId: { not: null } } });
    const platform = settings?.platform || {};
    const webhookUrl = `https://${platform.domain || "clawdos.com"}/api/telegram/webhook`;

    return NextResponse.json({
      configured: !!tg.botToken,
      tokenMasked: tg.botToken ? tg.botToken.slice(0,10) + "..." : "",
      botInfo,
      webhookInfo,
      linkedUsers,
      webhookUrl,
      webhookActive: webhookInfo?.url === webhookUrl,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { botToken, action } = await req.json();

    let settings: any = {};
    try { settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); } catch (_e) {}

    if (action === "disconnect") {
      // Delete webhook first
      if (settings?.telegram?.botToken) {
        await fetch(`https://api.telegram.org/bot${settings.telegram.botToken}/deleteWebhook`).catch(() => {});
      }
      settings.telegram = { enabled: false };
      fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
      return NextResponse.json({ ok: true, message: "Telegram disconnected" });
    }

    if (!botToken) return NextResponse.json({ error: "botToken required" }, { status: 400 });

    // Validate token
    const meRes = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
    const meData = await meRes.json();
    if (!meData.ok) return NextResponse.json({ error: `Invalid token: ${meData.description}` }, { status: 400 });

    // Set webhook
    const platform = settings?.platform || {};
    const domain = platform.domain || "clawdos.com";
    const webhookUrl = `https://${domain}/api/telegram/webhook`;

    const whRes = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        url: webhookUrl,
        allowed_updates: ["message", "edited_message"],
        drop_pending_updates: true,
      }),
    });
    const whData = await whRes.json();

    if (!whData.ok) return NextResponse.json({ error: `Webhook error: ${whData.description}` }, { status: 400 });

    // Save to settings
    settings.telegram = { botToken, enabled: true, botUsername: meData.result.username, webhookUrl };
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));

    // Also update OpenClaw config to DISABLE its native Telegram 
    // (since we are now handling it via webhook)
    try {
      const ocPath = path.join(process.env.OPENCLAW_DIR || "/root/.openclaw", "openclaw.json");
      const oc = JSON.parse(fs.readFileSync(ocPath, "utf8"));
      // Remove telegram from OpenClaw channels (we handle it now)
      if (oc.channels?.telegram) {
        delete oc.channels.telegram;
        fs.writeFileSync(ocPath, JSON.stringify(oc, null, 2));
        // Restart OpenClaw to pick up config
        // (we can't restart from app, orchestrator or user must do it)
      }
    } catch (_e) {}

    return NextResponse.json({ 
      ok: true, 
      botInfo: meData.result,
      webhookUrl,
      message: `@${meData.result.username} connected! Webhook active.`
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
