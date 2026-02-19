"use client";
import { useState, useEffect } from "react";
import { Shield, Lock, Server, Globe, Loader2, Check, X, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SecurityPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/security").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const checks = data ? [
    { label: "Firewall Active (UFW)", pass: data.firewall?.active, detail: data.firewall?.active ? `${data.firewall.rules?.length} rules configured` : "UFW is disabled" },
    { label: "SSH Password Auth Disabled", pass: !data.ssh?.passwordAuth, detail: data.ssh?.passwordAuth ? "Password login enabled — vulnerable to brute force" : "Key-only authentication" },
    { label: "SSH Root Login Disabled", pass: !data.ssh?.rootLogin, detail: data.ssh?.rootLogin ? "Root can login directly via SSH" : "Root login disabled" },
    { label: "Docker Socket Removed", pass: !data.docker?.socketExposed, detail: data.docker?.socketExposed ? "docker.sock mounted in app — host RCE risk" : "Not exposed" },
    { label: "App Runs as Non-Root", pass: !data.docker?.runningAsRoot, detail: `Running as: ${data.docker?.appUser || "unknown"}` },
    { label: "Agent SOUL.md Hardened", pass: data.agent?.soulHardened, detail: data.agent?.soulHardened ? "Prompt injection protection active" : "No security prompt configured" },
  ] : [];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-red-500/5 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Security</h1>
          <p className="text-body-sm text-jarvis-text-muted">Platform security posture and audit</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <>
          {/* Score */}
          <div className="relative overflow-hidden rounded-2xl border p-6 text-center"
            style={{ borderColor: data.score >= 5 ? "rgba(16,185,129,0.15)" : data.score >= 3 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                     background: data.score >= 5 ? "rgba(16,185,129,0.03)" : data.score >= 3 ? "rgba(245,158,11,0.03)" : "rgba(239,68,68,0.03)" }}>
            <p className={cn("text-5xl font-bold", data.score >= 5 ? "text-emerald-400" : data.score >= 3 ? "text-amber-400" : "text-red-400")}>
              {data.score}/{data.maxScore}
            </p>
            <p className="text-xs text-jarvis-text-muted mt-1">Security Score</p>
          </div>

          {/* Checks */}
          <div className="space-y-2">
            {checks.map((c, i) => (
              <div key={i} className={cn("flex items-center gap-4 px-5 py-4 rounded-xl border",
                c.pass ? "bg-emerald-500/[0.03] border-emerald-500/10" : "bg-red-500/[0.03] border-red-500/10")}>
                {c.pass ? <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" /> : <X className="w-5 h-5 text-red-400 flex-shrink-0" />}
                <div className="flex-1">
                  <p className={cn("text-xs font-semibold", c.pass ? "text-emerald-400" : "text-red-400")}>{c.label}</p>
                  <p className="text-[10px] text-jarvis-text-muted mt-0.5">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Firewall Rules */}
          {data.firewall?.rules?.length > 0 && (
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Globe className="w-4 h-4" /> Firewall Rules</h3>
              <div className="space-y-1">
                {data.firewall.rules.map((r: string, i: number) => (
                  <div key={i} className="px-3 py-2 bg-white/[0.02] rounded-lg text-[10px] font-mono text-jarvis-text-muted">{r}</div>
                ))}
              </div>
            </div>
          )}

          {/* SSH */}
          {data.ssh?.failedAttempts24h > 0 && (
            <div className="bg-amber-500/[0.05] border border-amber-500/10 rounded-xl px-4 py-3 flex items-center gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <p className="text-xs text-amber-400">{data.ssh.failedAttempts24h} failed SSH login attempts in the last 24 hours</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
