import { NextRequest, NextResponse } from "next/server";
import { isAdmin, requireAdmin } from "@/lib/admin";
import { readSettings } from "@/app/api/admin/settings/route";
import fs from "fs";
import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const SETTINGS_PATH = path.join(OPENCLAW_DIR, "jarvis-settings.json");

function writeSettings(s: any) {
  const dir = path.dirname(SETTINGS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2), "utf8");
}

// Built-in skills catalog
const CATALOG = [
  { id: "web_search", name: "Web Search", desc: "Real-time web search via Tavily / Composio", category: "Research", tier: "all", icon: "🔍", composioToolkit: "TAVILY" },
  { id: "code_exec", name: "Code Execution", desc: "Run Python & JS in a sandboxed environment", category: "Developer", tier: "all", icon: "⚡", composioToolkit: null },
  { id: "email_mgmt", name: "Email Management", desc: "Read, draft, and send emails via Gmail / Outlook", category: "Productivity", tier: "all", icon: "📧", composioToolkit: "GMAIL" },
  { id: "calendar", name: "Calendar Assistant", desc: "Create & manage events, check availability", category: "Productivity", tier: "all", icon: "📅", composioToolkit: "GOOGLECALENDAR" },
  { id: "file_analysis", name: "File Analysis", desc: "PDF, Excel, image analysis — extract text & insights", category: "AI Tools", tier: "all", icon: "📄", composioToolkit: null },
  { id: "image_gen", name: "Image Generation", desc: "Generate images with DALL-E or Stable Diffusion", category: "AI Tools", tier: "claw", icon: "🎨", composioToolkit: null },
  { id: "memory", name: "Long-term Memory", desc: "Persistent knowledge base across all sessions", category: "Intelligence", tier: "all", icon: "🧠", composioToolkit: null },
  { id: "data_analysis", name: "Data Analysis", desc: "Analyze CSV/Excel, generate charts and summaries", category: "Research", tier: "claw", icon: "📊", composioToolkit: null },
  { id: "notion", name: "Notion", desc: "Read/write Notion pages and databases", category: "Productivity", tier: "claw", icon: "📝", composioToolkit: "NOTION" },
  { id: "github", name: "GitHub", desc: "Manage repos, issues, PRs, and code reviews", category: "Developer", tier: "claw", icon: "🐙", composioToolkit: "GITHUB" },
  { id: "slack", name: "Slack", desc: "Send messages, read channels, manage workspace", category: "Productivity", tier: "claw", icon: "💬", composioToolkit: "SLACK" },
  { id: "google_sheets", name: "Google Sheets", desc: "Read/write spreadsheets, sync data automatically", category: "Productivity", tier: "all", icon: "📋", composioToolkit: "GOOGLESHEETS" },
  { id: "browser_use", name: "Browser Automation", desc: "Fill forms, click buttons, automate web workflows", category: "Automation", tier: "claw_pro", icon: "🌐", composioToolkit: null },
  { id: "telegram", name: "Telegram Bot", desc: "Send messages and notifications via Telegram", category: "Channels", tier: "all", icon: "✈️", composioToolkit: "TELEGRAM" },
  { id: "youtube", name: "YouTube Research", desc: "Transcribe, summarize, and research YouTube videos", category: "Research", tier: "claw", icon: "🎥", composioToolkit: "YOUTUBE" },
];

function getSkillsSettings() {
  const settings = readSettings();
  const skillsConfig = settings.skills || {};
  return { catalog: CATALOG, config: skillsConfig };
}

// GET /api/admin/skills — admin: full catalog + config
// GET /api/admin/skills?user=1 — public: enabled skills for current user tier
export async function GET(req: NextRequest) {
  const isUserReq = req.nextUrl.searchParams.get("user") === "1";

  if (!isUserReq && !(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { catalog, config } = getSkillsSettings();

  if (isUserReq) {
    // Return skills with install status for the user
    const skills = catalog.map(s => ({
      ...s,
      enabled: config[s.id]?.enabled ?? (s.tier === "all"),
      userCanInstall: config[s.id]?.userInstallable ?? true,
    }));
    return NextResponse.json({ skills });
  }

  const skills = catalog.map(s => ({
    ...s,
    enabled: config[s.id]?.enabled ?? (s.tier === "all"),
    userInstallable: config[s.id]?.userInstallable ?? true,
    systemPromptSnippet: config[s.id]?.systemPromptSnippet ?? "",
  }));

  return NextResponse.json({ skills, total: skills.length });
}

// PUT /api/admin/skills — update skill config
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const settings = readSettings();
    if (!settings.skills) settings.skills = {};

    if (body.skillId) {
      // Update single skill
      settings.skills[body.skillId] = {
        ...(settings.skills[body.skillId] || {}),
        ...body.config,
      };
    } else if (body.bulk) {
      // Bulk update: { skillId: { enabled, userInstallable } }
      for (const [id, cfg] of Object.entries(body.bulk as Record<string, any>)) {
        settings.skills[id] = { ...(settings.skills[id] || {}), ...cfg };
      }
    }

    writeSettings(settings);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
