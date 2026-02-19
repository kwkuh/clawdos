
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { readFileSync, writeFileSync, existsSync } from "fs";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];
const SETTINGS_FILE = "/root/.openclaw/jarvis-settings.json";

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

function getSettings() {
  if (!existsSync(SETTINGS_FILE)) return {};
  return JSON.parse(readFileSync(SETTINGS_FILE, "utf-8"));
}

function saveSettings(data: any) {
  writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const settings = getSettings();
  return NextResponse.json({
    branding: settings.branding || { platformName: "Jarvis.md", tagline: "AI Agents For the Masses", accentColor: "#E23D28", bgColor: "#060808" },
    landing: settings.landing || { heroTitle: "Your AI.\nAlways On.", heroSubtitle: "Deploy your personal AI agent in seconds.", ctaText: "Get Started Free", showPricing: true, showComparison: true },
    webChat: settings.webChat || { welcomeMessage: "Hello! How can I help you today?", suggestedPrompts: "What can you do?\nHelp me write an email", rateLimit: 60 },
    skills: settings.skills || {},
  });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const settings = getSettings();
  if (body.branding) settings.branding = body.branding;
  if (body.landing) settings.landing = body.landing;
  if (body.webChat) settings.webChat = body.webChat;
  if (body.skills) settings.skills = body.skills;
  saveSettings(settings);
  return NextResponse.json({ saved: true });
}
