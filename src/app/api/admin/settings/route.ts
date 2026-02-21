import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_PATH = path.join(OPENCLAW_DIR, "jarvis-settings.json");

const DEFAULTS = {
  platform: { name: "Jarvis.md", domain: "jarvis.md", adminEmail: "kuhlaksana@gmail.com", tagline: "AI Agents Without Infrastructure" },
  features: { registration: true, byok: true, billing: false, rateLimit: true, emailNotifications: false, maintenance: false },
  plans: [
    { name: "Trial", key: "trial", price: 0, credits: 0, label: "50 free messages" },
    { name: "Claw", key: "claw", price: 19, credits: 19, label: "$19 credits/mo" },
    { name: "Claw Pro", key: "claw_pro", price: 49, credits: 53.90, label: "$53.90 credits/mo (+10%)" },
    { name: "Claw Team", key: "claw_team", price: 99, credits: 118.80, label: "$118.80 credits/mo (+20%, 5 seats)" },
  ],
};

function readSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8"));
    // Migrate old tiers to plans if needed
    if (raw.tiers && !raw.plans) { raw.plans = DEFAULTS.plans; delete raw.tiers; }
    // Ensure all top-level keys exist
    return {
      platform: { ...DEFAULTS.platform, ...(raw.platform || {}) },
      features: { ...DEFAULTS.features, ...(raw.features || {}) },
      plans: raw.plans || DEFAULTS.plans,
      ...raw,
    };
  } catch { return { ...DEFAULTS }; }
}

function writeSettings(s: any) {
  // Ensure directory exists
  const dir = path.dirname(SETTINGS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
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
    if (body.plans) current.plans = body.plans;
    writeSettings(current);
    return NextResponse.json({ success: true, settings: current });
  } catch (e: any) {
    console.error("[Settings PUT]", e);
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
