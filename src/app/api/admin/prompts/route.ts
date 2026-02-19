
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "fs";
import path from "path";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];
const OPENCLAW_DIR = "/root/.openclaw";

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const agentDirs = ["main", "conv", "user", "test"];
  const prompts: any[] = [];

  for (const dir of agentDirs) {
    const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
    const content = existsSync(soulPath) ? readFileSync(soulPath, "utf-8") : "";
    const modelsPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "models.json");
    const hasModels = existsSync(modelsPath);
    prompts.push({ dir, content, hasModels, path: soulPath });
  }

  // Also read openclaw.json for agent defaults
  const configPath = path.join(OPENCLAW_DIR, "openclaw.json");
  const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, "utf-8")) : {};

  return NextResponse.json({ prompts, config: { agents: config.agents } });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { dir, content } = await req.json();
  if (!dir || content === undefined) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const allowed = ["main", "conv", "user", "test"];
  if (!allowed.includes(dir)) return NextResponse.json({ error: "Invalid dir" }, { status: 400 });

  const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
  writeFileSync(soulPath, content, "utf-8");

  return NextResponse.json({ saved: true, dir });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action, content } = await req.json();

  if (action === "sync_all") {
    const agentDirs = ["main", "conv", "user", "test"];
    for (const dir of agentDirs) {
      const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
      writeFileSync(soulPath, content, "utf-8");
    }
    return NextResponse.json({ synced: agentDirs.length });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
