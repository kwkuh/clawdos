const express = require("express");
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const app = express();
app.use(express.json());

const AGENTS_BASE = "/data/agents";
const OPENCLAW_IMAGE = "jarvis-md-openclaw:latest";
const DOCKER_NETWORK = "jarvis-md_jarvis-net";
const OPENCLAW_DIR = "/openclaw";

function docker(args) {
  try {
    return execSync(`docker ${args}`, { encoding: "utf-8", timeout: 120000 }).trim();
  } catch (err) {
    throw new Error(err.stderr || err.message);
  }
}

function safeExec(cmd, timeout = 15000) {
  try { return execSync(cmd, { encoding: "utf-8", timeout }).trim(); } catch { return ""; }
}

function cname(agentId, displayName) {
  // Prefer displayName (email prefix or user name) for human-readable container names
  const base = displayName
    ? displayName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 12)
    : agentId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
  return `jarvis-agent-${base}`;
}

// ============================================================
// AGENT CRUD (existing endpoints — preserved)
// ============================================================

app.post("/agents", async (req, res) => {
  const { agentId, agentName, displayName, personality, useCase, soulMd, modelsJson, openclawJson } = req.body;
  if (!agentId) return res.status(400).json({ error: "agentId required" });

  const name = cname(agentId, displayName);
  const agentDir = path.join(AGENTS_BASE, agentId);

  try {
    ["conv/agent", "user/agent", "main/agent", "test/agent"].forEach(sub => {
      fs.mkdirSync(path.join(agentDir, "agents", sub), { recursive: true });
    });

    const parsedOcJson = typeof openclawJson === "string" ? openclawJson : JSON.stringify(openclawJson, null, 2);
    let finalOcJson = parsedOcJson;
    try { const parsed = JSON.parse(parsedOcJson); finalOcJson = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2); } catch { finalOcJson = parsedOcJson; }
    fs.writeFileSync(path.join(agentDir, "openclaw.json"), finalOcJson);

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

    try { docker(`stop ${name}`); } catch {}
    try { docker(`rm ${name}`); } catch {}

    docker(`create --name ${name} --restart unless-stopped --network ${DOCKER_NETWORK} --memory 512m --cpus 0.5 -e ENABLE_SOCAT=true -v ${agentDir}:/root/.openclaw ${OPENCLAW_IMAGE}`);
    docker(`start ${name}`);

    let running = false;
    for (let i = 0; i < 15; i++) {
      try { if (docker(`inspect -f {{.State.Status}} ${name}`) === "running") { running = true; break; } } catch {}
      execSync("sleep 1");
    }

    if (!running) {
      const logs = docker(`logs --tail 20 ${name}`);
      return res.status(500).json({ error: "Container failed to start", logs });
    }

    let ready = false;
    for (let i = 0; i < 30; i++) {
      try { const logs = docker(`logs --tail 10 ${name}`); if (logs.includes("listening on ws://")) { ready = true; break; } } catch {}
      execSync("sleep 1");
    }

    res.json({ success: true, containerId: name, hostname: name, port: 18790, wsUrl: `ws://${name}:18790`, ready });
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
    res.json({ success: true, status, ready: logs.includes("listening on ws://"), containerName: name });
  } catch {
    res.json({ success: true, status: "not_found", ready: false, containerName: name });
  }
});

app.get("/agents", (req, res) => {
  try {
    const raw = docker("ps -a --filter name=jarvis-agent- --format {{.Names}}|{{.Status}}|{{.State}}");
    const agents = raw ? raw.split("\n").map(l => { const [n, s, st] = l.split("|"); return { name: n, status: s, state: st }; }) : [];
    res.json({ success: true, agents, count: agents.length });
  } catch { res.json({ success: true, agents: [], count: 0 }); }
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

app.post("/agents/openclaw/restart", (req, res) => {
  try { docker("restart jarvis-openclaw"); res.json({ success: true }); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================================
// HEALTH
// ============================================================
app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// ============================================================
// METRICS — comprehensive server + container stats
// ============================================================
app.get("/metrics", (req, res) => {
  try {
    // Container list
    const psRaw = safeExec('docker ps -a --format "CNAME={{.Names}}|CSTAT={{.Status}}|CSTATE={{.State}}|CIMG={{.Image}}|CCREATED={{.CreatedAt}}|CPORTS={{.Ports}}"');
    const runningNames = [];
    const containerMap = {};
    psRaw.split("\n").filter(Boolean).forEach(line => {
      const get = (key) => { const m = line.match(new RegExp(key + "=([^|]*)")); return m ? m[1] : ""; };
      const name = get("CNAME"), status = get("CSTAT"), state = get("CSTATE");
      containerMap[name] = {
        name, status, state, image: get("CIMG"), created: get("CCREATED"), ports: get("CPORTS"),
        running: state === "running", cpu: "0%", mem: "0B / 0B", memPct: "0%", net: "0B / 0B", pids: 0
      };
      if (state === "running") runningNames.push(name);
    });

    // Stats for running containers
    if (runningNames.length > 0) {
      const statsRaw = safeExec('docker stats --no-stream --format "CNAME={{.Name}}|CCPU={{.CPUPerc}}|CMEM={{.MemUsage}}|CMEMP={{.MemPerc}}|CNET={{.NetIO}}|CPIDS={{.PIDs}}"');
      statsRaw.split("\n").filter(Boolean).forEach(line => {
        const get = (key) => { const m = line.match(new RegExp(key + "=([^|]*)")); return m ? m[1] : ""; };
        const name = get("CNAME");
        if (containerMap[name]) {
          Object.assign(containerMap[name], {
            cpu: get("CCPU"), mem: get("CMEM"), memPct: get("CMEMP"), net: get("CNET"), pids: parseInt(get("CPIDS")) || 0
          });
        }
      });
    }

    const containers = Object.values(containerMap);

    // System metrics (host-level via orchestrator which has host access)
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const cpus = os.cpus();

    // CPU usage calculation
    const cpuInfo = cpus.map((cpu, i) => {
      const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
      const idle = cpu.times.idle;
      return { core: i, model: cpu.model, speed: cpu.speed, usage: Math.round(((total - idle) / total) * 100) };
    });
    const avgCpuUsage = cpuInfo.length > 0 ? Math.round(cpuInfo.reduce((a, c) => a + c.usage, 0) / cpuInfo.length) : 0;

    // Disk
    const diskRaw = safeExec("df -h / --output=size,used,avail,pcent | tail -1").split(/\s+/).filter(Boolean);
    const diskDetailed = safeExec("df -h --output=source,fstype,size,used,avail,pcent,target | tail -n +2");

    // Docker disk usage
    const dockerDisk = safeExec("docker system df --format '{{.Type}}|{{.TotalCount}}|{{.Size}}|{{.Reclaimable}}'");
    const dockerDiskParsed = dockerDisk.split("\n").filter(Boolean).map(l => {
      const [type, count, size, reclaimable] = l.split("|");
      return { type, count, size, reclaimable };
    });

    // Network interfaces
    const interfaces = os.networkInterfaces();
    const netInfo = {};
    Object.entries(interfaces).forEach(([name, addrs]) => {
      netInfo[name] = addrs.filter(a => a.family === "IPv4").map(a => a.address);
    });

    res.json({
      containers,
      system: {
        hostname: os.hostname(),
        platform: os.platform(),
        arch: os.arch(),
        nodeVersion: process.version,
        cpuModel: cpus[0]?.model || "Unknown",
        cpuCount: cpus.length,
        cpuCores: cpuInfo,
        cpuUsagePercent: avgCpuUsage,
        cpuLoad: os.loadavg(),
        memTotal: totalMem,
        memFree: freeMem,
        memUsed: usedMem,
        memPercent: Math.round((usedMem / totalMem) * 100),
        memTotalHuman: (totalMem / (1024**3)).toFixed(1) + " GB",
        memUsedHuman: (usedMem / (1024**3)).toFixed(1) + " GB",
        memFreeHuman: (freeMem / (1024**3)).toFixed(1) + " GB",
        diskTotal: diskRaw[0] || "?",
        diskUsed: diskRaw[1] || "?",
        diskFree: diskRaw[2] || "?",
        diskPct: diskRaw[3] || "?",
        diskDetailed: diskDetailed.split("\n").filter(Boolean).map(l => {
          const p = l.split(/\s+/).filter(Boolean);
          return { source: p[0], fstype: p[1], size: p[2], used: p[3], avail: p[4], pct: p[5], mount: p[6] };
        }),
        uptime: os.uptime(),
        uptimeHuman: Math.floor(os.uptime() / 86400) + "d " + Math.floor((os.uptime() % 86400) / 3600) + "h " + Math.floor((os.uptime() % 3600) / 60) + "m",
        networkInterfaces: netInfo,
      },
      docker: {
        disk: dockerDiskParsed,
        info: safeExec("docker info --format '{{.ServerVersion}}|{{.ContainersRunning}}|{{.ContainersStopped}}|{{.Images}}'").split("|"),
      },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// LOGS — container logs with search + filter
// ============================================================
app.get("/logs", (req, res) => {
  try {
    const service = req.query.service || "all";
    const lines = parseInt(req.query.lines) || 100;
    const search = (req.query.search || "").toLowerCase();

    const allContainers = ["jarvis-app", "jarvis-openclaw", "jarvis-db", "jarvis-redis", "jarvis-nginx", "jarvis-orchestrator"];
    const targets = service === "all" ? allContainers : allContainers.filter(c => c.includes(service));

    const logs = {};
    const errors = [];

    for (const c of targets) {
      let raw = safeExec(`docker logs ${c} --tail ${lines} 2>&1`, 10000);
      const allLines = raw.split("\n").filter(Boolean);

      if (search) {
        logs[c] = allLines.filter(l => l.toLowerCase().includes(search));
      } else {
        logs[c] = allLines;
      }

      // Extract errors
      for (const line of allLines) {
        if (/error|ERR|FATAL|panic|crash|ECONNREFUSED|ENOMEM/i.test(line) && !/no-cache|npm notice|loglevel|node_modules/i.test(line)) {
          errors.push({ service: c, line: line.substring(0, 300) });
        }
      }
    }

    res.json({ logs, errors, services: allContainers });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// CONTAINERS — manage individual containers
// ============================================================
app.post("/containers/:name/restart", (req, res) => {
  const allowed = ["jarvis-app", "jarvis-openclaw", "jarvis-nginx", "jarvis-redis", "jarvis-db"];
  if (!allowed.includes(req.params.name)) return res.status(400).json({ error: "Invalid container" });
  try { docker(`restart ${req.params.name}`); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/containers/prune", (req, res) => {
  try { const out = safeExec("docker system prune -f 2>&1", 30000); res.json({ success: true, output: out }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/containers/:name/logs", (req, res) => {
  const lines = parseInt(req.query.lines) || 100;
  try { const logs = safeExec(`docker logs ${req.params.name} --tail ${lines} 2>&1`, 10000); res.json({ logs: logs.split("\n") }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// DATABASE — postgres metrics via docker exec
// ============================================================
app.get("/database", (req, res) => {
  try {
    const dbSize = safeExec('docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT pg_database_size(current_database())"').trim();
    const dbSizeHuman = safeExec('docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT pg_size_pretty(pg_database_size(current_database()))"').trim();
    const connInfo = safeExec('docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT json_build_object(\'total\', count(*), \'active\', count(*) FILTER (WHERE state = \'active\'), \'idle\', count(*) FILTER (WHERE state = \'idle\')) FROM pg_stat_activity WHERE datname = \'jarvismd\'"').trim();
    const tableInfo = safeExec('docker exec jarvis-db psql -U jarvis -d jarvismd -t -c "SELECT json_agg(t) FROM (SELECT tablename as name, pg_size_pretty(pg_total_relation_size(quote_ident(tablename))) as size, pg_total_relation_size(quote_ident(tablename)) as size_bytes FROM pg_tables WHERE schemaname = \'public\' ORDER BY pg_total_relation_size(quote_ident(tablename)) DESC) t"').trim();

    let connections = {};
    try { connections = JSON.parse(connInfo); } catch {}

    let tables = [];
    try { tables = JSON.parse(tableInfo) || []; } catch {}

    res.json({
      sizeBytes: parseInt(dbSize) || 0,
      sizeHuman: dbSizeHuman || "?",
      connections,
      tables,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// PROMPTS — read/write SOUL.md files
// ============================================================
app.get("/prompts", (req, res) => {
  const dirs = ["main", "conv", "user", "test"];
  const prompts = dirs.map(dir => {
    const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
    try { return { dir, content: fs.readFileSync(soulPath, "utf8") }; }
    catch { return { dir, content: "" }; }
  });
  const workspace = path.join(OPENCLAW_DIR, "workspace", "SOUL.md");
  let masterSoul = "";
  try { masterSoul = fs.readFileSync(workspace, "utf8"); } catch {}
  res.json({ prompts, masterSoul });
});

app.post("/prompts", (req, res) => {
  const { dir, content } = req.body;
  if (!dir || content === undefined) return res.status(400).json({ error: "dir + content required" });
  const soulPath = path.join(OPENCLAW_DIR, "agents", dir, "agent", "SOUL.md");
  try { fs.writeFileSync(soulPath, content); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// START
// ============================================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, "0.0.0.0", () => console.log(`Orchestrator listening on :${PORT}`));
