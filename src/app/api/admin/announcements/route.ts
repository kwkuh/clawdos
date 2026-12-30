import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isAdmin } from "@/lib/admin";
import { readSettings } from "@/app/api/admin/settings/route";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_PATH = path.join(OPENCLAW_DIR, "clawdos-settings.json");

function writeSettings(s: any) {
  const dir = path.dirname(SETTINGS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2), "utf8");
}

// Public GET  -  returns active announcement for the app banner
export async function GET(req: NextRequest) {
  const isAdminReq = req.nextUrl.searchParams.get("admin") === "1";
  if (isAdminReq && !(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const settings = readSettings();
  const content = settings.content || {};

  if (isAdminReq) {
    return NextResponse.json({
      active: content.announcementBannerActive || false,
      message: content.announcementBanner || "",
      type: content.announcementBannerType || "info",
      link: content.announcementBannerLink || "",
    });
  }

  if (!content.announcementBannerActive || !content.announcementBanner) {
    return NextResponse.json({ active: false });
  }
  return NextResponse.json({
    active: true,
    message: content.announcementBanner,
    type: content.announcementBannerType || "info",
    link: content.announcementBannerLink || "",
  });
}

// PUT  -  update announcement (admin only)
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const settings = readSettings();
    settings.content = {
      ...settings.content,
      announcementBanner: body.message || "",
      announcementBannerActive: body.active ?? false,
      announcementBannerType: body.type || "info",
      announcementBannerLink: body.link || "",
    };
    writeSettings(settings);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
