import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_PATH = path.join(OPENCLAW_DIR, "clawdos-settings.json");

const DEFAULTS = {
  platform: {
    name: "ClawdOS",
    domain: "clawdos.com",
    adminEmail: process.env.SUPER_ADMIN_EMAIL || "admin@clawdos.com",
    tagline: "AI Agents Without Infrastructure",
    supportUrl: "",
    privacyUrl: "",
    termsUrl: "",
  },
  seo: {
    title: "ClawdOS  -  Your AI Agent, Always On",
    description: "Deploy your personal AI agent in seconds. It handles email, calendar, research  -  while you focus on what matters.",
    keywords: "AI agent, personal assistant, automation, ClawdOS",
    ogImage: "",
    twitterCard: "summary_large_image",
    twitterSite: "",
    canonicalUrl: "https://clawdos.com",
    robots: "index, follow",
    sitemapEnabled: true,
    googleSiteVerification: "",
    analyticsId: "",
  },
  branding: {
    accentColor: "#E23D28",
    logoUrl: "",
    faviconUrl: "",
    ogImageUrl: "",
    brandFont: "Instrument Serif",
    footerText: "(c) 2026 ClawdOS. All rights reserved.",
  },
  content: {
    heroTitle: "Your AI Agent, Always On",
    heroSubtitle: "Deploy your personal AI agent in seconds. It handles email, calendar, research  -  while you focus on what matters.",
    ctaText: "Get Started",
    announcementBanner: "",
    announcementBannerActive: false,
    maintenanceMessage: "We're back shortly. Thank you for your patience.",
    loginPageNote: "",
  },
  features: {
    registration: true,
    byok: true,
    billing: true,
    rateLimit: true,
    emailNotifications: false,
    maintenance: false,
    waitlist: false,
    referral: true,
  },
  plans: [
    { name: "Trial", key: "trial", price: 0, credits: 0, label: "50 free messages" },
    { name: "Claw", key: "claw", price: 19, credits: 19, label: "$19 credits/mo" },
    { name: "Claw Pro", key: "claw_pro", price: 49, credits: 53.90, label: "$53.90 credits/mo (+10%)" },
    { name: "Claw Team", key: "claw_team", price: 99, credits: 118.80, label: "$118.80 credits/mo (+20%, 5 seats)" },
  ],
};

export function readSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf8"));
    if (raw.tiers && !raw.plans) { raw.plans = DEFAULTS.plans; delete raw.tiers; }
    return {
      platform: { ...DEFAULTS.platform, ...(raw.platform || {}) },
      seo: { ...DEFAULTS.seo, ...(raw.seo || {}) },
      branding: { ...DEFAULTS.branding, ...(raw.branding || {}) },
      content: { ...DEFAULTS.content, ...(raw.content || {}) },
      features: { ...DEFAULTS.features, ...(raw.features || {}) },
      plans: raw.plans || DEFAULTS.plans,
      ...raw,
    };
  } catch (_e) { return { ...DEFAULTS }; }
}

function writeSettings(s: any) {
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
    if (body.seo) current.seo = { ...current.seo, ...body.seo };
    if (body.branding) current.branding = { ...current.branding, ...body.branding };
    if (body.content) current.content = { ...current.content, ...body.content };
    if (body.features) current.features = { ...current.features, ...body.features };
    if (body.plans) current.plans = body.plans;
    writeSettings(current);
    return NextResponse.json({ success: true, settings: current });
  } catch (e: any) {
    console.error("[Settings PUT]", e);
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
