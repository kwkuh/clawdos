
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_FILE = path.join(OPENCLAW_DIR, "jarvis-settings.json");

function getSettings() {
  if (!existsSync(SETTINGS_FILE)) return {};
  return JSON.parse(readFileSync(SETTINGS_FILE, "utf-8"));
}

function saveSettings(data: any) {
  const dir = path.dirname(SETTINGS_FILE);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const settings = getSettings();
  return NextResponse.json(settings.appearance || {
    theme: "dark",
    brandName: "Jarvis.md",
    accentColor: "#E23D28",
    logo: null,
    welcomeMessage: "Hey, I'm Jarvis.",
    skills: {},
  });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    const settings = getSettings();
    settings.appearance = { ...settings.appearance, ...body };
    saveSettings(settings);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
