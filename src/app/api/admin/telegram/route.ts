import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getBotToken, setBotToken, setWebhook, deleteWebhook, getBotInfo } from "@/lib/telegram";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();
    const token = getBotToken();
    const masked = token ? token.slice(0, 8) + "..." + token.slice(-4) : "";

    let botInfo = null;
    if (token) {
      try { botInfo = await getBotInfo(); } catch {}
    }

    const linkedUsers = await db.user.count({ where: { telegramChatId: { not: null } } });

    return NextResponse.json({
      configured: !!token,
      tokenMasked: masked,
      botInfo,
      linkedUsers,
      webhookUrl: token ? process.env.NEXT_PUBLIC_APP_URL + "/api/telegram/webhook" : null,
    });
  } catch { return NextResponse.json({ error: "Forbidden" }, { status: 403 }); }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (body.action === "configure") {
      const token = body.token?.trim();
      if (!token) return NextResponse.json({ error: "Token required" }, { status: 400 });

      // Verify token
      setBotToken(token);
      const botInfo = await getBotInfo();
      if (!botInfo) {
        setBotToken("");
        return NextResponse.json({ error: "Invalid bot token" }, { status: 400 });
      }

      // Set webhook
      const webhookUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://jarvis.md") + "/api/telegram/webhook";
      const ok = await setWebhook(webhookUrl);
      if (!ok) {
        return NextResponse.json({ error: "Failed to set webhook. Make sure your domain has valid SSL." }, { status: 500 });
      }

      return NextResponse.json({ ok: true, botInfo, webhookUrl });
    }

    if (body.action === "disconnect") {
      await deleteWebhook();
      setBotToken("");
      return NextResponse.json({ ok: true });
    }

    if (body.action === "refresh_webhook") {
      const webhookUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://jarvis.md") + "/api/telegram/webhook";
      const ok = await setWebhook(webhookUrl);
      return NextResponse.json({ ok });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch { return NextResponse.json({ error: "Forbidden" }, { status: 403 }); }
}
