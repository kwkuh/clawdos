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
  { id: "telegram", name: "Telegram Bot", desc: "Send messages and notifications via Telegram", category: "Productivity", tier: "all", icon: "✈️", composioToolkit: null },
  { id: "cron_tasks", name: "Scheduled Tasks", desc: "Schedule recurring tasks and automations", category: "Automation", tier: "claw", icon: "⏰", composioToolkit: null },
  // Superpowers: Development Methodology skills (obra/superpowers)
  { id: "sp_brainstorming", name: "Brainstorming", desc: "Socratic design refinement — explores alternatives before writing code", category: "Development", tier: "all", icon: "🧠", composioToolkit: null, superpowers: true, superpowersId: "brainstorming" },
  { id: "sp_systematic_debugging", name: "Systematic Debugging", desc: "4-phase root cause analysis — systematic over ad-hoc guessing", category: "Development", tier: "all", icon: "🔎", composioToolkit: null, superpowers: true, superpowersId: "systematic-debugging" },
  { id: "sp_test_driven_development", name: "Test-Driven Development", desc: "RED-GREEN-REFACTOR cycle — write failing tests first, always", category: "Development", tier: "all", icon: "✅", composioToolkit: null, superpowers: true, superpowersId: "test-driven-development" },
  { id: "sp_writing_plans", name: "Writing Plans", desc: "Break work into bite-sized tasks with exact file paths and verification steps", category: "Development", tier: "all", icon: "📋", composioToolkit: null, superpowers: true, superpowersId: "writing-plans" },
  { id: "sp_executing_plans", name: "Executing Plans", desc: "Batch execution with human checkpoints every 3-5 tasks", category: "Development", tier: "all", icon: "⚡", composioToolkit: null, superpowers: true, superpowersId: "executing-plans" },
  { id: "sp_subagent_driven_development", name: "Subagent Development", desc: "Parallel subagent workflows with two-stage code review", category: "Development", tier: "all", icon: "🤖", composioToolkit: null, superpowers: true, superpowersId: "subagent-driven-development" },
  { id: "sp_verification_before_completion", name: "Verify Before Done", desc: "Ensure changes actually work before declaring success", category: "Development", tier: "all", icon: "🎯", composioToolkit: null, superpowers: true, superpowersId: "verification-before-completion" },
  { id: "sp_requesting_code_review", name: "Code Review", desc: "Pre-review checklist — reviews against plan by severity", category: "Development", tier: "all", icon: "👁️", composioToolkit: null, superpowers: true, superpowersId: "requesting-code-review" },
  { id: "sp_using_git_worktrees", name: "Git Worktrees", desc: "Isolated workspaces on new branches for parallel development", category: "Development", tier: "all", icon: "🌿", composioToolkit: null, superpowers: true, superpowersId: "using-git-worktrees" },
  { id: "sp_finishing_a_development_branch", name: "Finish Branch", desc: "Verify tests, present merge/PR/keep/discard options, clean up", category: "Development", tier: "all", icon: "🏁", composioToolkit: null, superpowers: true, superpowersId: "finishing-a-development-branch" },
  { id: "sp_dispatching_parallel_agents", name: "Parallel Agents", desc: "Concurrent subagent workflows for independent tasks", category: "Development", tier: "all", icon: "🔀", composioToolkit: null, superpowers: true, superpowersId: "dispatching-parallel-agents" },
  { id: "sp_receiving_code_review", name: "Receive Code Review", desc: "Respond to code review feedback systematically", category: "Development", tier: "all", icon: "📬", composioToolkit: null, superpowers: true, superpowersId: "receiving-code-review" },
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
