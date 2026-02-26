import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import fs from "fs";

import pathLib from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const OPENCLAW_CONFIG = pathLib.join(OPENCLAW_DIR, "openclaw.json");
const AGENT_DIRS = [
  pathLib.join(OPENCLAW_DIR, "agents/conv/agent"),
  pathLib.join(OPENCLAW_DIR, "agents/user/agent"),
  pathLib.join(OPENCLAW_DIR, "agents/test/agent"),
  pathLib.join(OPENCLAW_DIR, "agents/main/agent"),
];

// GET: Current routing chain
export async function GET() {
  try {
    await requireAdmin();
    const rules = await db.$queryRaw`
      SELECT r.*, m."modelId", m."displayName", m."tier",
        m."costInput", m."costOutput", m."priceInput", m."priceOutput",
        p."name" as "providerName", p."displayName" as "providerDisplayName"
      FROM "RoutingRule" r
      JOIN "Model" m ON m.id = r."modelId"
      JOIN "Provider" p ON p.id = m."providerId"
      WHERE r."isActive" = true
      ORDER BY r."priority"
    `;
    return NextResponse.json({ rules });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// PUT: Update routing chain (full replace)
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const { rules } = await req.json(); // [{ modelId, isPrimary, isFallback }]
    if (!rules || !Array.isArray(rules)) return NextResponse.json({ error: "rules array required" }, { status: 400 });

    // Clear old rules
    await db.$executeRaw`DELETE FROM "RoutingRule"`;

    // Insert new rules
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      await db.$executeRaw`
        INSERT INTO "RoutingRule" ("id", "priority", "modelId", "isPrimary", "isFallback")
        VALUES (${`rt-${i}`}, ${i + 1}, ${r.modelId}, ${r.isPrimary || false}, ${r.isFallback || false})
      `;
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// POST: Sync DB config -> openclaw.json + agent dirs
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    // Get all active providers and their models
    const providers = await db.$queryRaw`SELECT * FROM "Provider" WHERE "isActive" = true` as any[];
    const models = await db.$queryRaw`
      SELECT m.*, p."name" as "providerName", p."baseUrl", p."apiKey", p."apiType"
      FROM "Model" m JOIN "Provider" p ON p.id = m."providerId"
      WHERE m."isActive" = true
      ORDER BY m."sortOrder"
    ` as any[];
    const routing = await db.$queryRaw`
      SELECT r.*, m."modelId", p."name" as "providerName"
      FROM "RoutingRule" r
      JOIN "Model" m ON m.id = r."modelId"
      JOIN "Provider" p ON p.id = m."providerId"
      WHERE r."isActive" = true
      ORDER BY r.priority
    ` as any[];

    // Read existing openclaw.json
    let config: any = {};
    try { config = JSON.parse(fs.readFileSync(OPENCLAW_CONFIG, "utf8")); } catch (_e) {}

    // Build providers block
    const providerBlock: any = {};
    for (const p of providers) {
      const pModels = models.filter((m: any) => m.providerName === p.name);
      providerBlock[p.name] = {
        baseUrl: p.baseUrl,
        apiKey: p.apiKey,
        api: p.apiType,
        models: pModels.map((m: any) => ({
          id: m.modelId,
          name: m.displayName,
          reasoning: m.reasoning,
          vision: m.vision,
          input: ["text", ...(m.vision ? ["image"] : [])],
          cost: {
            input: Number(m.costInput),
            output: Number(m.costOutput),
            cacheRead: 0,
            cacheWrite: 0,
          },
          contextWindow: m.contextWindow,
          maxTokens: m.maxTokens,
        })),
      };
    }

    config.models = { ...config.models, mode: "merge", providers: providerBlock };

    // Build routing
    const primary = routing.find((r: any) => r.isPrimary);
    const fallbacks = routing.filter((r: any) => r.isFallback);

    if (primary) {
      config.agents = config.agents || {};
      config.agents.defaults = config.agents.defaults || {};
      config.agents.defaults.model = {
        primary: `${primary.providerName}/${primary.modelId}`,
        fallbacks: fallbacks.map((f: any) => `${f.providerName}/${f.modelId}`),
      };

      // Build allowlist
      const allowlist: any = {};
      for (const m of models) {
        allowlist[`${m.providerName}/${m.modelId}`] = { alias: m.displayName.toLowerCase().replace(/\s+/g, "-") };
      }
      config.agents.defaults.models = allowlist;
    }

    // Write openclaw.json
    fs.writeFileSync(OPENCLAW_CONFIG, JSON.stringify(config, null, 2), "utf8");

    // Build and write models.json for each agent dir
    const modelsJson: any = { providers: {} };
    for (const p of providers) {
      modelsJson.providers[p.name] = {
        type: p.apiType,
        baseUrl: p.baseUrl,
        apiKey: p.apiKey,
      };
    }

    for (const dir of AGENT_DIRS) {
      try {
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(`${dir}/models.json`, JSON.stringify(modelsJson, null, 2), "utf8");
      } catch (e) {
        console.error(`Failed to write ${dir}/models.json:`, e);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Config synced to openclaw.json and agent dirs. Restart OpenClaw to apply.",
      providers: providers.length,
      models: models.length,
      routing: routing.length,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

