import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import fs from "fs";

import path from "path";

const OPENCLAW_DIR = process.env.OPENCLAW_DIR || "/var/openclaw";
const CONFIG_PATH = path.join(OPENCLAW_DIR, "openclaw.json");

function readConfig() {
  try { return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")); }
  catch { return null; }
}

function writeConfig(config: any) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), "utf8");
}

export async function GET() {
  try {
    await requireAdmin();
    const config = readConfig();
    if (!config) return NextResponse.json({ error: "Config not found" }, { status: 404 });

    const provider = config.models?.providers?.haimaker || {};
    const models = provider.models || [];
    const defaults = config.agents?.defaults || {};
    const primary = defaults.model?.primary || "";
    const fallbacks = defaults.model?.fallbacks || [];

    return NextResponse.json({ provider: { name: "haimaker", baseUrl: provider.baseUrl, api: provider.api }, models, routing: { primary, fallbacks }, gateway: config.gateway || {} });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const config = readConfig();
    if (!config) return NextResponse.json({ error: "Config not found" }, { status: 404 });

    if (body.models) config.models.providers.haimaker.models = body.models;
    if (body.primary) config.agents.defaults.model.primary = body.primary;
    if (body.fallbacks) config.agents.defaults.model.fallbacks = body.fallbacks;
    if (body.apiKey) config.models.providers.haimaker.apiKey = body.apiKey;

    writeConfig(config);
    return NextResponse.json({ success: true, message: "Config updated. Restart OpenClaw to apply." });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { model } = await req.json();
    if (!model?.id) return NextResponse.json({ error: "model.id required" }, { status: 400 });

    const config = readConfig();
    if (!config) return NextResponse.json({ error: "Config not found" }, { status: 404 });

    const existing = config.models.providers.haimaker.models || [];
    const idx = existing.findIndex((m: any) => m.id === model.id);
    if (idx >= 0) existing[idx] = { ...existing[idx], ...model };
    else existing.push(model);
    config.models.providers.haimaker.models = existing;

    writeConfig(config);
    return NextResponse.json({ success: true, models: existing });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { modelId } = await req.json();
    if (!modelId) return NextResponse.json({ error: "modelId required" }, { status: 400 });

    const config = readConfig();
    if (!config) return NextResponse.json({ error: "Config not found" }, { status: 404 });

    config.models.providers.haimaker.models = (config.models.providers.haimaker.models || []).filter((m: any) => m.id !== modelId);
    writeConfig(config);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
