const express = require("express");
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const AGENTS_BASE = "/data/agents";
const OPENCLAW_IMAGE = "jarvis-md-openclaw:latest";
const DOCKER_NETWORK = "jarvis-md_jarvis-net";

function docker(args) {
  try {
    return execSync(`docker ${args}`, { encoding: "utf-8", timeout: 120000 }).trim();
  } catch (err) {
    throw new Error(err.stderr || err.message);
  }
}

function cname(agentId) {
  return `jarvis-agent-${agentId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`;
}

app.post("/agents", async (req, res) => {
  const { agentId, agentName, personality, useCase, soulMd, modelsJson, openclawJson } = req.body;
  if (!agentId) return res.status(400).json({ error: "agentId required" });

  const name = cname(agentId);
  const agentDir = path.join(AGENTS_BASE, agentId);

  try {
    // Create agent directory structure
    ["conv/agent", "user/agent", "main/agent", "test/agent"].forEach(sub => {
      fs.mkdirSync(path.join(agentDir, "agents", sub), { recursive: true });
    });

    // Write openclaw.json
    // Parse if string (JSON comes double-encoded from API)
    const parsedOcJson = typeof openclawJson === "string" ? openclawJson : JSON.stringify(openclawJson, null, 2);
    // If it looks like a JSON string that was stringified, parse it
    let finalOcJson = parsedOcJson;
    try {
      const parsed = JSON.parse(parsedOcJson);
      finalOcJson = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
    } catch { finalOcJson = parsedOcJson; }
    fs.writeFileSync(path.join(agentDir, "openclaw.json"), finalOcJson);

    // Write models.json + SOUL.md to all agent subdirs
    ["conv", "user", "main", "test"].forEach(sub => {
      const ap = path.join(agentDir, "agents", sub, "agent");
      if (modelsJson) {
        let mj = modelsJson;
        try { const p = JSON.parse(modelsJson); mj = typeof p === "string" ? p : JSON.stringify(p, null, 2); } catch {}
        fs.writeFileSync(path.join(ap, "models.json"), mj);
      }
      if (soulMd) fs.writeFileSync(path.join(ap, "SOUL.md"), soulMd);
      if (!fs.existsSync(path.join(ap, "auth.json"))) fs.writeFileSync(path.join(ap, "auth.json"), "{}");
    });

    // Remove existing container if any
    try { docker(`stop ${name}`); } catch {}
    try { docker(`rm ${name}`); } catch {}

    // Create container — single command string
    docker(`create --name ${name} --restart unless-stopped --network ${DOCKER_NETWORK} --memory 512m --cpus 0.5 -e ENABLE_SOCAT=true -v ${agentDir}:/root/.openclaw ${OPENCLAW_IMAGE}`);
    docker(`start ${name}`);

    // Wait for container to run
    let running = false;
    for (let i = 0; i < 15; i++) {
      try {
        const st = docker(`inspect -f {{.State.Status}} ${name}`);
        if (st === "running") { running = true; break; }
      } catch {}
      execSync("sleep 1");
    }

    if (!running) {
      const logs = docker(`logs --tail 20 ${name}`);
      return res.status(500).json({ error: "Container failed to start", logs });
    }

    // Wait for OpenClaw gateway ready
    let ready = false;
    for (let i = 0; i < 30; i++) {
      try {
        const logs = docker(`logs --tail 10 ${name}`);
        if (logs.includes("listening on ws://")) { ready = true; break; }
      } catch {}
      execSync("sleep 1");
    }

    res.json({
      success: true,
      containerId: name,
      hostname: name,
      port: 18790,
      wsUrl: `ws://${name}:18790`,
      ready,
    });
  } catch (err) {
    console.error("Create error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/agents/:agentId", (req, res) => {
  const name = cname(req.params.agentId);
  try {
    const status = docker(`inspect -f {{.State.Status}} ${name}`);
    const logs = docker(`logs --tail 10 ${name}`);
    const ready = logs.includes("listening on ws://");
    res.json({ success: true, status, ready, containerName: name });
  } catch {
    res.json({ success: true, status: "not_found", ready: false, containerName: name });
  }
});

app.get("/agents", (req, res) => {
  try {
    const raw = docker(`ps -a --filter name=jarvis-agent- --format {{.Names}}|{{.Status}}|{{.State}}`);
    const agents = raw ? raw.split("\n").map(l => {
      const [n, s, st] = l.split("|");
      return { name: n, status: s, state: st };
    }) : [];
    res.json({ success: true, agents, count: agents.length });
  } catch {
    res.json({ success: true, agents: [], count: 0 });
  }
});

app.delete("/agents/:agentId", (req, res) => {
  const name = cname(req.params.agentId);
  try { docker(`stop ${name}`); } catch {}
  try { docker(`rm ${name}`); } catch {}
  res.json({ success: true, removed: name });
});

app.post("/agents/:agentId/restart", (req, res) => {
  const name = cname(req.params.agentId);
  try { docker(`restart ${name}`); res.json({ success: true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));


// ============================================================
// METRICS endpoint — container stats for admin dashboard
// ============================================================
app.get('/metrics', (req, res) => {
  try {
    const fmt = (s, sep) => {
      try { return require('child_process').execSync(s, {encoding:'utf-8', timeout:15000}).trim(); } catch(e) { return sep||''; }
    };
    const psRaw = fmt('docker ps -a --format "CNAME={{.Names}}|CSTAT={{.Status}}|CSTATE={{.State}}"');
    const containers = psRaw.split('\n').filter(Boolean).map(line => {
      const get = (key) => { const m = line.match(new RegExp(key+'=([^|]+)')); return m ? m[1] : ''; };
      const name = get('CNAME'), status = get('CSTAT'), state = get('CSTATE');
      let cpu='0%', mem='—', memPct=0, net='—', pids=0;
      if (state === 'running') {
        const st = fmt('docker stats '+name+' --no-stream --format "CPU={{.CPUPerc}}|MEM={{.MemUsage}}|MEMP={{.MemPerc}}|NET={{.NetIO}}|PIDS={{.PIDs}}"');
        const g = (k) => { const m = st.match(new RegExp(k+'=([^|]+)')); return m ? m[1].trim() : ''; };
        cpu=g('CPU')||'0%'; mem=g('MEM')||'—'; memPct=parseInt(g('MEMP'))||0; net=g('NET')||'—'; pids=parseInt(g('PIDS'))||0;
      }
      return { name, status, cpu, mem, memPct, net, pids };
    });
    res.json({ containers });
  } catch(e) { res.status(500).json({ error: e.message, containers: [] }); }
});});

// ============================================================
// PROMPTS endpoint — read/write SOUL.md files
// ============================================================
const pathMod = require('path');
const OPENCLAW_DIR = '/openclaw';

app.get('/prompts', (req, res) => {
  const dirs = ['main', 'conv', 'user', 'test'];
  const prompts = dirs.map(dir => {
    const soulPath = pathMod.join(OPENCLAW_DIR, 'agents', dir, 'agent', 'SOUL.md');
    const modelsPath = pathMod.join(OPENCLAW_DIR, 'agents', dir, 'agent', 'models.json');
    let content = '';
    try { content = fs.readFileSync(soulPath, 'utf8'); } catch {}
    return { dir, content, hasModels: fs.existsSync(modelsPath), path: soulPath };
  });
  let workspaceSoul = '';
  try { workspaceSoul = fs.readFileSync(pathMod.join(OPENCLAW_DIR, 'workspace', 'SOUL.md'), 'utf8'); } catch {}
  res.json({ prompts, workspaceSoul });
});

app.put('/prompts/:dir', express.json(), (req, res) => {
  const { dir } = req.params;
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'content required' });
  const targets = [];
  if (dir === 'workspace') {
    targets.push(pathMod.join(OPENCLAW_DIR, 'workspace', 'SOUL.md'));
    targets.push(pathMod.join(OPENCLAW_DIR, 'workspace-conv', 'SOUL.md'));
  } else {
    targets.push(pathMod.join(OPENCLAW_DIR, 'agents', dir, 'agent', 'SOUL.md'));
    try {
      const instDir = pathMod.join(OPENCLAW_DIR, 'instances');
      if (fs.existsSync(instDir)) {
        fs.readdirSync(instDir).forEach(inst => {
          targets.push(pathMod.join(instDir, inst, 'agents', dir, 'agent', 'SOUL.md'));
        });
      }
    } catch {}
  }
  let saved = 0;
  targets.forEach(p => {
    try { fs.mkdirSync(pathMod.dirname(p), { recursive: true }); fs.writeFileSync(p, content, 'utf8'); saved++; } catch (e) { console.error('write error:', p, e.message); }
  });
  res.json({ ok: true, saved, targets: targets.length });
});

app.listen(3001, "0.0.0.0", () => {
  console.log("Orchestrator listening on :3001");
  console.log("Agents base:", AGENTS_BASE);
});