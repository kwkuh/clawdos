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
  { id: "file_analysis", name: "File Analysis", desc: "PDF, Excel, image analysis  -  extract text & insights", category: "AI Tools", tier: "all", icon: "📄", composioToolkit: null },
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
  { id: "sp_brainstorming", name: "Brainstorming", desc: "Socratic design refinement  -  explores alternatives before writing code", category: "Development", tier: "all", icon: "🧠", composioToolkit: null, superpowers: true, superpowersId: "brainstorming" },
  { id: "sp_systematic_debugging", name: "Systematic Debugging", desc: "4-phase root cause analysis  -  systematic over ad-hoc guessing", category: "Development", tier: "all", icon: "🔎", composioToolkit: null, superpowers: true, superpowersId: "systematic-debugging" },
  { id: "sp_test_driven_development", name: "Test-Driven Development", desc: "RED-GREEN-REFACTOR cycle  -  write failing tests first, always", category: "Development", tier: "all", icon: "✅", composioToolkit: null, superpowers: true, superpowersId: "test-driven-development" },
  { id: "sp_writing_plans", name: "Writing Plans", desc: "Break work into bite-sized tasks with exact file paths and verification steps", category: "Development", tier: "all", icon: "📋", composioToolkit: null, superpowers: true, superpowersId: "writing-plans" },
  { id: "sp_executing_plans", name: "Executing Plans", desc: "Batch execution with human checkpoints every 3-5 tasks", category: "Development", tier: "all", icon: "⚡", composioToolkit: null, superpowers: true, superpowersId: "executing-plans" },
  { id: "sp_subagent_driven_development", name: "Subagent Development", desc: "Parallel subagent workflows with two-stage code review", category: "Development", tier: "all", icon: "🤖", composioToolkit: null, superpowers: true, superpowersId: "subagent-driven-development" },
  { id: "sp_verification_before_completion", name: "Verify Before Done", desc: "Ensure changes actually work before declaring success", category: "Development", tier: "all", icon: "🎯", composioToolkit: null, superpowers: true, superpowersId: "verification-before-completion" },
  { id: "sp_requesting_code_review", name: "Code Review", desc: "Pre-review checklist  -  reviews against plan by severity", category: "Development", tier: "all", icon: "👁️", composioToolkit: null, superpowers: true, superpowersId: "requesting-code-review" },
  { id: "sp_using_git_worktrees", name: "Git Worktrees", desc: "Isolated workspaces on new branches for parallel development", category: "Development", tier: "all", icon: "🌿", composioToolkit: null, superpowers: true, superpowersId: "using-git-worktrees" },
  { id: "sp_finishing_a_development_branch", name: "Finish Branch", desc: "Verify tests, present merge/PR/keep/discard options, clean up", category: "Development", tier: "all", icon: "🏁", composioToolkit: null, superpowers: true, superpowersId: "finishing-a-development-branch" },
  { id: "sp_dispatching_parallel_agents", name: "Parallel Agents", desc: "Concurrent subagent workflows for independent tasks", category: "Development", tier: "all", icon: "🔀", composioToolkit: null, superpowers: true, superpowersId: "dispatching-parallel-agents" },
  { id: "sp_receiving_code_review", name: "Receive Code Review", desc: "Respond to code review feedback systematically", category: "Development", tier: "all", icon: "📬", composioToolkit: null, superpowers: true, superpowersId: "receiving-code-review" },

  // Community Skills (curated from awesome-openclaw-skills / ClawHub)
  { id: "cs_clawlist", name: "Task Orchestrator", desc: "Multi-step project manager  -  MUST use for any long-running or complex multi-task project", category: "Community", tier: "all", icon: "📝", composioToolkit: null, community: true, clawSlug: "clawlist" },
  { id: "cs_plansuite", name: "Plan Suite", desc: "Unified planning+execution: create file-based plan, execute with checkpoints", category: "Community", tier: "all", icon: "🗂️", composioToolkit: null, community: true, clawSlug: "plansuite" },
  { id: "cs_piv", name: "PIV Workflow", desc: "Plan -> Implement -> Validate loop for systematic, verifiable development", category: "Community", tier: "all", icon: "🔄", composioToolkit: null, community: true, clawSlug: "piv" },
  { id: "cs_daily_rhythm", name: "Daily Rhythm", desc: "Automated daily planning and reflection  -  morning briefing + evening review", category: "Community", tier: "claw", icon: "☀️", composioToolkit: null, community: true, clawSlug: "daily-rhythm" },
  { id: "cs_quests", name: "Quests", desc: "Track and guide through complex multi-step real-world processes", category: "Community", tier: "all", icon: "🏆", composioToolkit: null, community: true, clawSlug: "quests" },
  { id: "cs_debug_pro", name: "Debug Pro", desc: "Systematic debugging methodology with language-specific debugging strategies", category: "Community", tier: "all", icon: "🐛", composioToolkit: null, community: true, clawSlug: "debug-pro" },
  { id: "cs_tdd_guide", name: "TDD Guide", desc: "Test-driven development with test generation, coverage tracking, and CI integration", category: "Community", tier: "all", icon: "🧪", composioToolkit: null, community: true, clawSlug: "tdd-guide" },
  { id: "cs_git_essentials", name: "Git Essentials", desc: "Essential Git commands and workflows for version control operations", category: "Community", tier: "all", icon: "🌿", composioToolkit: null, community: true, clawSlug: "git-essentials" },
  { id: "cs_conventional_commits", name: "Conventional Commits", desc: "Format commit messages using the Conventional Commits specification", category: "Community", tier: "all", icon: "📌", composioToolkit: null, community: true, clawSlug: "conventional-commits" },
  { id: "cs_docker_essentials", name: "Docker Essentials", desc: "Essential Docker commands and workflows for container management", category: "Community", tier: "claw", icon: "🐳", composioToolkit: null, community: true, clawSlug: "docker-essentials" },
  { id: "cs_nextjs_expert", name: "Next.js Expert", desc: "Next.js 14/15 App Router  -  components, routing, SSR, API routes, performance", category: "Community", tier: "claw", icon: "▲", composioToolkit: null, community: true, clawSlug: "nextjs-expert" },
  { id: "cs_senior_fullstack", name: "Senior Fullstack", desc: "Fullstack development toolkit with project scaffolding, API design, and DB patterns", category: "Community", tier: "claw", icon: "💻", composioToolkit: null, community: true, clawSlug: "senior-fullstack" },
  { id: "cs_shadcn_ui", name: "shadcn/ui", desc: "Build UI with shadcn/ui components and Tailwind CSS  -  patterns and best practices", category: "Community", tier: "all", icon: "🎨", composioToolkit: null, community: true, clawSlug: "shadcn-ui" },
  { id: "cs_exa_plus", name: "Exa Neural Search", desc: "Neural web search via Exa AI  -  semantically accurate results", category: "Community", tier: "all", icon: "🔍", composioToolkit: null, community: true, clawSlug: "exa-plus" },
  { id: "cs_firecrawl_skills", name: "Firecrawl Scraper", desc: "Web scraping, crawling, and search via Firecrawl API  -  extract structured data", category: "Community", tier: "claw", icon: "🕸️", composioToolkit: null, community: true, clawSlug: "firecrawl-skills" },
  { id: "cs_serper", name: "Google Search (Serper)", desc: "Google search via Serper API with full page content extraction", category: "Community", tier: "all", icon: "🔎", composioToolkit: null, community: true, clawSlug: "serper" },
  { id: "cs_proactive_research", name: "Proactive Research", desc: "Monitor topics of interest and proactively alert you to relevant developments", category: "Community", tier: "claw", icon: "📡", composioToolkit: null, community: true, clawSlug: "proactive-research" },
  { id: "cs_technews", name: "Tech News", desc: "Fetches top stories from TechMeme  -  summarizes linked articles with key takeaways", category: "Community", tier: "all", icon: "📰", composioToolkit: null, community: true, clawSlug: "technews" },
  { id: "cs_smart_model_switching", name: "Smart Model Router", desc: "Auto-route tasks to the most cost-effective model based on complexity", category: "Community", tier: "claw", icon: "🤖", composioToolkit: null, community: true, clawSlug: "smart-model-switching" },
  { id: "cs_create_agent_skills", name: "Skill Creator", desc: "Guide for creating effective OpenClaw skills  -  templates, validation, publishing", category: "Community", tier: "all", icon: "⚙️", composioToolkit: null, community: true, clawSlug: "create-agent-skills" },
  { id: "cs_rationality", name: "Rationality Framework", desc: "Structured framework for thinking clearly  -  reduce biases, improve decisions", category: "Community", tier: "all", icon: "🧠", composioToolkit: null, community: true, clawSlug: "rationality" },
  { id: "cs_war_room", name: "War Room", desc: "Multi-agent brainstorming for system design, architecture decisions, and critical thinking", category: "Community", tier: "claw", icon: "⚔️", composioToolkit: null, community: true, clawSlug: "war-room" },
  { id: "cs_prompt_log", name: "Prompt Log", desc: "Extract conversation transcripts from AI coding session logs", category: "Community", tier: "all", icon: "📋", composioToolkit: null, community: true, clawSlug: "prompt-log" },
  { id: "cs_slack", name: "Slack Control", desc: "Control Slack  -  send messages, read channels, manage workspace", category: "Community", tier: "claw", icon: "💬", composioToolkit: null, community: true, clawSlug: "slack" },
  { id: "cs_discord", name: "Discord Control", desc: "Control Discord  -  send messages, read channels, manage servers", category: "Community", tier: "claw", icon: "🎮", composioToolkit: null, community: true, clawSlug: "discord" },
  { id: "cs_smtp_send", name: "SMTP Email", desc: "Send emails via SMTP  -  plain text, HTML, and attachments", category: "Community", tier: "all", icon: "📧", composioToolkit: null, community: true, clawSlug: "smtp-send" },
  { id: "cs_whatsapp_styling", name: "WhatsApp Styling", desc: "Format and style messages for WhatsApp  -  markdown, bold, lists, emojis", category: "Community", tier: "all", icon: "💚", composioToolkit: null, community: true, clawSlug: "whatsapp-styling-guide" },
  { id: "cs_social_post", name: "Social Post", desc: "Post to Twitter/X and Farcaster with text and images", category: "Community", tier: "claw", icon: "📲", composioToolkit: null, community: true, clawSlug: "social-post" },
  { id: "cs_vercel", name: "Vercel Deploy", desc: "Deploy applications and manage projects with complete Vercel CLI reference", category: "Community", tier: "claw", icon: "▲", composioToolkit: null, community: true, clawSlug: "vercel" },
  { id: "cs_cloudflare", name: "Cloudflare", desc: "Manage Cloudflare Workers, KV, D1, R2, and secrets via Wrangler CLI", category: "Community", tier: "claw", icon: "🌐", composioToolkit: null, community: true, clawSlug: "cloudflare" },
  { id: "cs_coolify", name: "Coolify", desc: "Manage Coolify deployments, applications, databases, and services", category: "Community", tier: "claw", icon: "🚀", composioToolkit: null, community: true, clawSlug: "coolify" },
  { id: "cs_pm2", name: "PM2 Process Manager", desc: "Manage Node.js apps with PM2  -  start, stop, monitor, restart, logs", category: "Community", tier: "all", icon: "⚡", composioToolkit: null, community: true, clawSlug: "pm2" },
  { id: "cs_sentry_cli", name: "Sentry Error Monitoring", desc: "Sentry.io error monitoring via sentry-cli  -  view issues, releases, performance", category: "Community", tier: "claw", icon: "🔴", composioToolkit: null, community: true, clawSlug: "sentry-cli" },
  { id: "cs_uptime_kuma", name: "Uptime Kuma", desc: "Interact with Uptime Kuma monitoring  -  check status, add monitors, alerts", category: "Community", tier: "claw", icon: "📊", composioToolkit: null, community: true, clawSlug: "uptime-kuma" },
  { id: "cs_playwright_cli", name: "Playwright Browser", desc: "Browser automation via Playwright CLI  -  scrape, test, fill forms, screenshots", category: "Community", tier: "claw", icon: "🎭", composioToolkit: null, community: true, clawSlug: "playwright-cli" },
  { id: "cs_firecrawl_search", name: "Firecrawl Web Search", desc: "Web search and page scraping via Firecrawl API  -  structured content extraction", category: "Community", tier: "all", icon: "🔥", composioToolkit: null, community: true, clawSlug: "firecrawl-search" },
  { id: "cs_google_web_search", name: "Grounded Web Search", desc: "Grounded question answering  -  automatically searches the web for accurate answers", category: "Community", tier: "all", icon: "🌍", composioToolkit: null, community: true, clawSlug: "google-web-search" },
  { id: "cs_context7", name: "Context7 Docs", desc: "Up-to-date library documentation and code examples  -  always current, never stale", category: "Community", tier: "all", icon: "📚", composioToolkit: null, community: true, clawSlug: "context7" },
  { id: "cs_n8n_api", name: "n8n Automation", desc: "Operate n8n workflows via REST API  -  trigger, manage, and monitor automations", category: "Community", tier: "claw", icon: "🔗", composioToolkit: null, community: true, clawSlug: "n8n-api" },
  { id: "cs_cognitive_memory", name: "Cognitive Memory", desc: "Intelligent multi-store memory  -  episodic, semantic, procedural, working memory", category: "Community", tier: "claw", icon: "🧬", composioToolkit: null, community: true, clawSlug: "cognitive-memory" },
  { id: "cs_deepwork_tracker", name: "Deep Work Tracker", desc: "Track deep work sessions locally  -  start, stop, status, daily summary", category: "Community", tier: "all", icon: "⏱️", composioToolkit: null, community: true, clawSlug: "deepwork-tracker" },
  { id: "cs_logseq", name: "Logseq", desc: "Commands for interacting with a local Logseq instance  -  notes, pages, queries", category: "Community", tier: "claw", icon: "📖", composioToolkit: null, community: true, clawSlug: "logseq" },
  { id: "cs_hardcover", name: "Hardcover Books", desc: "Query reading lists and book data from Hardcover.app via GraphQL API", category: "Community", tier: "all", icon: "📕", composioToolkit: null, community: true, clawSlug: "hardcover" },
  { id: "cs_sql_toolkit", name: "SQL Toolkit", desc: "Query, design, migrate, and optimize SQL databases across engines", category: "Community", tier: "all", icon: "🗄️", composioToolkit: null, community: true, clawSlug: "sql-toolkit" },
  { id: "cs_budget_variance", name: "Budget Analyzer", desc: "Analyze budget vs. actual spend  -  variance reports, trend detection", category: "Community", tier: "claw", icon: "💰", composioToolkit: null, community: true, clawSlug: "budget-variance-analyzer" },
  { id: "cs_watch_my_money", name: "Transaction Analyzer", desc: "Analyze bank transactions, categorize spending, track monthly patterns", category: "Community", tier: "claw", icon: "💳", composioToolkit: null, community: true, clawSlug: "watch-my-money" },
  { id: "cs_commit_analyzer", name: "Commit Analyzer", desc: "Analyze git commit patterns to monitor autonomous agent activity", category: "Community", tier: "all", icon: "📈", composioToolkit: null, community: true, clawSlug: "commit-analyzer" },
  { id: "cs_ghost", name: "Ghost CMS", desc: "Manage Ghost CMS blog posts via Admin API  -  create, edit, publish", category: "Community", tier: "claw", icon: "👻", composioToolkit: null, community: true, clawSlug: "ghost" },
  { id: "cs_youtube_api", name: "YouTube API", desc: "YouTube API access without quota hassle  -  search, fetch metadata, captions", category: "Community", tier: "claw", icon: "▶️", composioToolkit: null, community: true, clawSlug: "youtube-api" },
  { id: "cs_newsletter", name: "Newsletter Creator", desc: "Industry-specific newsletter creation and curation  -  research, write, send", category: "Community", tier: "claw", icon: "📮", composioToolkit: null, community: true, clawSlug: "newsletter-creation-curation" },
  { id: "cs_work_report", name: "Work Report", desc: "Write a daily or weekly work report using git commits as source of truth", category: "Community", tier: "all", icon: "📊", composioToolkit: null, community: true, clawSlug: "work-report" },
];

function getSkillsSettings() {
  const settings = readSettings();
  const skillsConfig = settings.skills || {};
  return { catalog: CATALOG, config: skillsConfig };
}

// GET /api/admin/skills  -  admin: full catalog + config
// GET /api/admin/skills?user=1  -  public: enabled skills for current user tier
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

// PUT /api/admin/skills  -  update skill config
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
