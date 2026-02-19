import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import fs from "fs";

const SETTINGS_PATH = "/root/.openclaw/jarvis-settings.json";

const DEFAULTS = {
  platform: { name: "Jarvis.md", domain: "jarvis.md", adminEmail: "kuhlaksana@gmail.com", tagline: "AI Agents Without Infrastructure" },
  features: { registration: true, byok: true, billing: false, rateLimit: true, emailNotifications: false, maintenance: false },
  tiers: [
    { name: "Free", price: 0, tokens: 0, label: "Unlimited (BYOK)" },
    { name: "Pro", price: 15, tokens: 500000, label: "500K tokens/mo" },
    { name: "Team", price: 39, tokens: 2000000, label: "2M tokens/mo" },
  ],
};

function readSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8")); }
  catch { return { ...DEFAULTS }; }
}

function writeSettings(s: any) {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2), "utf8");
}

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(readSettings());
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const current = readSettings();
    if (body.platform) current.platform = { ...current.platform, ...body.platform };
    if (body.features) current.features = { ...current.features, ...body.features };
    if (body.tiers) current.tiers = body.tiers;
    writeSettings(current);
    return NextResponse.json({ success: true, settings: current });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
