import { NextResponse } from "next/server";
import { getSession } from "@/lib/get-session";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.env.OPENCLAW_DIR || "/var/openclaw", "clawdos-settings.json");

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });

    // Get bot info from settings
    let botUsername = null;
    let botEnabled = false;
    try {
      const settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8"));
      botUsername = settings?.telegram?.botUsername || null;
      botEnabled = !!settings?.telegram?.botToken && settings?.telegram?.enabled !== false;
    } catch (_e) {}

    return NextResponse.json({
      connected: !!(user as any).telegramChatId,
      username: (user as any).telegramUsername || null,
      chatId: (user as any).telegramChatId || null,
      linkedAt: (user as any).telegramLinkedAt || null,
      pendingCode: (user as any).telegramLinkCode || null,
      botUsername,
      botEnabled,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
