
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { execSync } from "child_process";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

function safeExec(cmd: string): string {
  try { return execSync(cmd, { timeout: 10000 }).toString().trim(); } catch { return ""; }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // UFW status
  const ufw = safeExec("ufw status verbose 2>/dev/null");
  const ufwActive = ufw.includes("Status: active");
  const ufwRules = ufw.split("\n").filter(l => l.includes("ALLOW") || l.includes("DENY") || l.includes("REJECT"));

  // SSH config
  const sshConfig = safeExec("cat /etc/ssh/sshd_config 2>/dev/null");
  const passwordAuth = /PasswordAuthentication\s+yes/i.test(sshConfig);
  const rootLogin = /PermitRootLogin\s+yes/i.test(sshConfig);

  // Docker security
  const dockerSocket = safeExec("docker exec jarvis-app ls /var/run/docker.sock 2>&1");
  const dockerSocketExposed = !dockerSocket.includes("No such file");
  const appUser = safeExec("docker exec jarvis-app whoami 2>&1");

  // Listening ports
  const ports = safeExec("ss -tlnp 2>/dev/null | grep LISTEN");

  // Failed SSH attempts
  const failedSSH = safeExec("journalctl -u ssh --since '24 hours ago' 2>/dev/null | grep -c 'Failed password' || echo 0");

  // SOUL.md check
  const soulExists = safeExec("ls /root/.openclaw/agents/main/agent/SOUL.md 2>/dev/null");

  return NextResponse.json({
    firewall: { active: ufwActive, rules: ufwRules },
    ssh: { passwordAuth, rootLogin, failedAttempts24h: parseInt(failedSSH) || 0 },
    docker: { socketExposed: dockerSocketExposed, appUser, runningAsRoot: appUser === "root" },
    network: { listeningPorts: ports.split("\n").filter(Boolean) },
    agent: { soulHardened: !!soulExists },
    score: [!passwordAuth, !rootLogin, ufwActive, !dockerSocketExposed, appUser !== "root", !!soulExists].filter(Boolean).length,
    maxScore: 6,
  });
}
