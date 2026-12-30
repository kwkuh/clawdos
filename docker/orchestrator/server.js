/**
 * orchestrator/server.js -- Fly.io version
 *
 * Replaces docker CLI calls with Fly Machines API.
 * Each user agent = one Fly Machine (app: clawdos-agents).
 * Internal WS URL: ws://<machine-id>.vm.clawdos-agents.internal:18790
 */

const express = require("express");
const fs = require("fs");
const path = require("path");
const os = require("os");

const app = express();
app.use(express.json());

const AGENTS_BASE = "/data/agents";
const OPENCLAW_DIR = "/openclaw";

const FLY_API_TOKEN = process.env.FLY_API_TOKEN;
const FLY_AGENTS_APP = process.env.FLY_AGENTS_APP || "clawdos-agents";
const FLY_REGION = process.env.FLY_REGION || "sin";
const FLY_API_BASE = "https://api.machines.dev/v1";
const OPENCLAW_IMAGE = process.env.OPENCLAW_IMAGE || "registry.fly.io/clawdos-openclaw:latest";
const AGENT_VOLUME_PREFIX = process.env.AGENT_VOLUME_PREFIX || "agent_data_";

async function flyAPI(method, endpoint, body) {
  const url = `${FLY_API_BASE}${endpoint}`;
  const opts = {
    method,
    headers: {
      "Authorization": `Bearer ${FLY_API_TOKEN}`,
      "Content-Type": "application/json",
    },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (_e) { data = { raw: text }; }
  if (!res.ok) throw new Error(`Fly API ${method} ${endpoint} -> ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

async function flyAPISafe(method, endpoint, body) {
  try { return await flyAPI(method, endpoint, body); } catch (_e) { return null; }
}

function machineName(agentId, displayName) {
  const base = displayName
    ? displayName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 12)
    : agentId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
  return `agent-${base}`;
}

async function findMachine(agentId) {
  const machines = await flyAPISafe("GET", `/apps/${FLY_AGENTS_APP}/machines`);
  if (!machines || !Array.isArray(machines)) return null;
  return machines.find(m => m.config && m.config.metadata && m.config.metadata.agentId === agentId) || null;
}

async function waitForMachineState(machineId, targetState, maxAttempts) {
  maxAttempts = maxAttempts || 20;
  for (let i = 0; i < maxAttempts; i++) {
    const m = await flyAPISafe("GET", `/apps/${FLY_AGENTS_APP}/machines/${machineId}`);
    if (m && m.state === targetState) return true;
    await new Promise(r => setTimeout(r, 1500));
  }
  return false;
}

app.post("/agents", async (req, res) => {
  const { agentId, agentName, displayName, personality, useCase, soulMd, modelsJson, openclawJson } = req.body;
  if (!agentId) return res.status(400).json({ error: "agentId required" });
  const name = machineName(agentId, displayName);
  const agentDir = path.join(AGENTS_BASE, agentId);
  try {
    ["conv/agent", "user/agent", "main/agent", "test/agent"].forEach(sub => {
      fs.mkdirSync(path.join(agentDir, "agents", sub), { recursive: true });
    });
    const parsedOcJson = typeof openclawJson === "string" ? openclawJson : JSON.stringify(openclawJson, null, 2);
    let finalOcJson = parsedOcJson;
    try { const parsed = JSON.parse(parsedOcJson); finalOcJson = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2); } catch (_e) { finalOcJson = parsedOcJson; }
    fs.writeFileSync(path.join(agentDir, "openclaw.json"), finalOcJson);
    ["conv", "user", "main", "test"].forEach(sub => {
      const ap = path.join(agentDir, "agents", sub, "agent");
      if (modelsJson) {
        let mj = modelsJson;
        try { const p = JSON.parse(modelsJson); mj = typeof p === "string" ? p : JSON.stringify(p, null, 2); } catch (_e) {}
        fs.writeFileSync(path.join(ap, "models.json"), mj);
      }
      if (soulMd) fs.writeFileSync(path.join(ap, "SOUL.md"), soulMd);
      if (!fs.existsSync(path.join(ap, "auth.json"))) fs.writeFileSync(path.join(ap, "auth.json"), "{}");
    });
    const existing = await findMachine(agentId);
    if (existing) {
      await flyAPISafe("POST", `/apps/${FLY_AGENTS_APP}/machines/${existing.id}/stop`);
      await waitForMachineState(existing.id, "stopped", 10);
      await flyAPISafe("DELETE", `/apps/${FLY_AGENTS_APP}/machines/${existing.id}?force=true`);
    }
    const machineConfig = {
      name,
      region: FLY_REGION,
      config: {
        image: OPENCLAW_IMAGE,
        metadata: { agentId, displayName: displayName || "" },
        env: { ENABLE_SOCAT: "true" },
        restart: { policy: "on-failure", max_retries: 5 },
        guest: { cpu_kind: "shared", cpus: 1, memory_mb: 512 },
        mounts: [{ volume: `${AGENT_VOLUME_PREFIX}${agentId.replace(/[^a-zA-Z0-9]/g, "_")}`, path: "/root/.openclaw" }],
        services: [{ ports: [{ port: 18790, handlers: [] }], protocol: "tcp", internal_port: 18790 }],
      },
    };
    const machine = await flyAPI("POST", `/apps/${FLY_AGENTS_APP}/machines`, machineConfig);
    const machineId = machine.id;
    const started = await waitForMachineState(machineId, "started", 20);
    if (!started) return res.status(500).json({ error: "Machine failed to start", machineId });
    let ready = false;
    for (let i = 0; i < 15; i++) {
      const logs = await flyAPISafe("GET", `/apps/${FLY_AGENTS_APP}/machines/${machineId}/logs?instance_id=${machineId}&tail=20`);
      const logText = Array.isArray(logs) ? logs.map(l => l.message || "").join("\n") : "";
      if (logText.includes("listening on ws://")) { ready = true; break; }
      await new Promise(r => setTimeout(r, 1000));
    }
    const hostname = `${machineId}.vm.${FLY_AGENTS_APP}.internal`;
    const wsUrl = `ws://${hostname}:18790`;
    res.json({ success: true, machineId, hostname, port: 18790, wsUrl, ready });
  } catch (err) {
    console.error("Create error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/agents/:agentId", async (req, res) => {
  try {
    const machine = await findMachine(req.params.agentId);
    if (!machine) return res.json({ success: true, status: "not_found", ready: false });
    res.json({ success: true, status: machine.state, ready: machine.state === "started", machineId: machine.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get("/agents", async (req, res) => {
  try {
    const machines = await flyAPISafe("GET", `/apps/${FLY_AGENTS_APP}/machines`) || [];
    const agents = machines
      .filter(m => m.config && m.config.metadata && m.config.metadata.agentId)
      .map(m => ({ name: m.name, machineId: m.id, state: m.state, agentId: m.config.metadata.agentId }));
    res.json({ success: true, agents, count: agents.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete("/agents/:agentId", async (req, res) => {
  try {
    const machine = await findMachine(req.params.agentId);
    if (machine) {
      await flyAPISafe("POST", `/apps/${FLY_AGENTS_APP}/machines/${machine.id}/stop`);
      await waitForMachineState(machine.id, "stopped", 10);
      await flyAPI("DELETE", `/apps/${FLY_AGENTS_APP}/machines/${machine.id}?force=true`);
    }
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post("/agents/:agentId/restart", async (req, res) => {
  try {
    const machine = await findMachine(req.params.agentId);
    if (!machine) return res.status(404).json({ error: "Machine not found" });
    await flyAPI("POST", `/apps/${FLY_AGENTS_APP}/machines/${machine.id}/restart`);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post("/agents/openclaw/restart", async (req, res) => {
  try {
    const machines = await flyAPI("GET", "/apps/clawdos-openclaw/machines");
    if (machines && machines.length > 0) {
      await flyAPI("POST", `/apps/clawdos-openclaw/machines/${machines[0].id}/restart`);
    }
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

app.get("/metrics", async (req, res) => {
  try {
    const machines = await flyAPISafe("GET", `/apps/${FLY_AGENTS_APP}/machines`) || [];
    const containers = machines.map(m => ({
      name: m.name, machineId: m.id, state: m.state, region: m.region,
      running: m.state === "started",
      agentId: (m.config && m.config.metadata && m.config.metadata.agentId) || "",
      image: (m.config && m.config.image) || "",
      cpu: "N/A (Fly Machines)", mem: "N/A (Fly Machines)",
    }));
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const cpus = os.cpus();
    res.json({
      containers,
      system: {
        hostname: os.hostname(), platform: os.platform(), arch: os.arch(),
        nodeVersion: process.version, cpuCount: cpus.length, cpuLoad: os.loadavg(),
        memTotal: totalMem, memFree: freeMem, memUsed: usedMem,
        memPercent: Math.round((usedMem / totalMem) * 100),
        memTotalHuman: (totalMem / (1024 ** 3)).toFixed(1) + " GB",
        memUsedHuman: (usedMem / (1024 ** 3)).toFixed(1) + " GB",
        uptime: os.uptime(),
      },
      fly: { agentsApp: FLY_AGENTS_APP, region: FLY_REGION, totalAgentMachines: machines.length, runningAgents: machines.filter(m => m.state === "started").length },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/logs", async (req, res) => {
  try {
    const service = req.query.service || "all";
    const search = (req.query.search || "").toLowerCase();
    const apps = ["clawdos-app", "clawdos-openclaw", "clawdos-orchestrator"];
    const targets = service === "all" ? apps : apps.filter(a => a.includes(service));
    const logs = {};
    for (const appName of targets) {
      const machines = await flyAPISafe("GET", `/apps/${appName}/machines`) || [];
      logs[appName] = [];
      for (const m of machines.slice(0, 1)) {
        const raw = await flyAPISafe("GET", `/apps/${appName}/machines/${m.id}/logs?tail=100`);
        const lines = Array.isArray(raw) ? raw.map(l => l.message || "") : [];
        logs[appName] = search ? lines.filter(l => l.toLowerCase().includes(search)) : lines;
      }
    }
    res.json({ logs, services: targets });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/prompts", (req, res) => {
  const dirs = ["main", "conv", "user", "test"];
  const prompts = dirs.map(dir => {
    const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
    try { return { dir, content: fs.readFileSync(soulPath, "utf8") }; }
    catch (_e) { return { dir, content: "" }; }
  });
  const workspace = path.join(OPENCLAW_DIR, "workspace", "SOUL.md");
  let masterSoul = "";
  try { masterSoul = fs.readFileSync(workspace, "utf8"); } catch (_e) {}
  res.json({ prompts, masterSoul });
});

app.post("/prompts", (req, res) => {
  const { dir, content } = req.body;
  if (!dir || content === undefined) return res.status(400).json({ error: "dir + content required" });
  const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
  try { fs.writeFileSync(soulPath, content); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, "0.0.0.0", () => console.log(`Orchestrator listening on :${PORT} [Fly Machines mode]`));
