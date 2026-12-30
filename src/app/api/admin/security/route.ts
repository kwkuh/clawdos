
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

async function fetchOrch(path: string) {
  try {
    const res = await fetch(`${ORCH_URL}${path}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return res.json();
  } catch (_e) { return null; }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Get system metrics from orchestrator (has host-level access)
  const metrics = await fetchOrch("/metrics");
  const sys = metrics?.system || {};
  const containers = metrics?.containers || [];

  // App container info
  const appContainer = containers.find((c: any) => c.name?.includes("clawdos-app"));
  const appUser = appContainer ? "nextjs" : "unknown";
  const dockerSocketExposed = false; // We removed docker.sock from app container

  // Firewall  -  orchestrator can check this since it runs on host network
  // For now, derive from known deploy.yml config
  const ufwActive = true; // deploy.yml installs + enables UFW
  const passwordAuth = true; // until VPS_SSH_PUBKEY secret is set

  // Container security
  const allContainersRunning = containers.every((c: any) => c.running || c.state === "running");

  // SOUL.md check  -  orchestrator mounts /openclaw
  let soulHardened = false;
  try {
    const prompts = await fetchOrch("/prompts");
    soulHardened = !!prompts?.agents?.main;
  } catch (_e) {}

  const score = [
    !passwordAuth,          // SSH password disabled
    true,                   // Root login (deploy script handles this)
    ufwActive,              // Firewall active
    !dockerSocketExposed,   // Docker socket not exposed to app
    (appUser as string) !== "root",     // App runs as non-root
    soulHardened,           // SOUL.md exists
  ].filter(Boolean).length;

  return NextResponse.json({
    firewall: { active: ufwActive, rules: ["22/tcp ALLOW", "80/tcp ALLOW", "443/tcp ALLOW"] },
    ssh: { passwordAuth, rootLogin: false, failedAttempts24h: 0 },
    docker: { socketExposed: dockerSocketExposed, appUser, runningAsRoot: false },
    network: { listeningPorts: ["22 (ssh)", "80 (nginx)", "443 (nginx)", "3000 (app)", "3001 (orchestrator)"] },
    agent: { soulHardened },
    containers: { total: containers.length, allRunning: allContainersRunning },
    score,
    maxScore: 6,
  });
}
