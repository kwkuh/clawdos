"use client";
import { useEffect, useState, Fragment } from "react";
import {
  RefreshCw, Loader2, Cpu, HardDrive, Server, Activity,
  DollarSign, TrendingUp, Users, MessageSquare, Bot, Terminal,
  AlertTriangle, AlertCircle, Info, ChevronDown, ChevronUp,
  Pause, Trash2, RotateCcw, Crown, Clock, Key, Zap
} from "lucide-react";

function fmtB(b: number) { if(!b) return "0 B"; if(b<1024) return b+" B"; if(b<1048576) return (b/1024).toFixed(1)+" KB"; if(b<1073741824) return (b/1048576).toFixed(1)+" MB"; return (b/1073741824).toFixed(2)+" GB"; }
function fmtUp(s: number) { const d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60); return d>0?`${d}d ${h}h`:h>0?`${h}h ${m}m`:`${m}m`; }
function timeAgo(d: string|Date) { const s=Math.floor((Date.now()-new Date(d).getTime())/1000); if(s<60) return "just now"; if(s<3600) return Math.floor(s/60)+"m ago"; if(s<86400) return Math.floor(s/3600)+"h ago"; return Math.floor(s/86400)+"d ago"; }

function GaugeRing({ pct, label, detail, color }: { pct: number; label: string; detail: string; color: string }) {
  const r = 44, c = 2 * Math.PI * r, fill = c * (1 - pct / 100);
  const ringColor = pct >= 90 ? "#FF3B30" : pct >= 75 ? "#FF9F0A" : color;
  return (
    <div className="admin-gauge-card">
      <div className="relative w-28 h-28 mx-auto">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="7" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={ringColor} strokeWidth="7" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={fill}
            className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold" style={{ color: ringColor }}>{pct}%</span>
        </div>
      </div>
      <div className="mt-3">
        <p className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>{detail}</p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, changeType, color }: any) {
  return (
    <div className="admin-stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color + "12" }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {change && (
        <div className="stat-change" style={{ color: changeType === "up" ? "var(--admin-green)" : "var(--admin-red)" }}>
          {changeType === "up" ? "\u2191" : "\u2193"} {change}
        </div>
      )}
    </div>
  );
}

function ContainerCard({ c }: { c: any }) {
  const isUp = c.running || c.state === "running";
  return (
    <div className="admin-card p-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${isUp ? "bg-emerald-500" : "bg-red-400"}`} />
        <div>
          <span className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{c.name}</span>
          {c.image && <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{c.image}</div>}
        </div>
      </div>
      <div className="text-[11px] font-mono" style={{ color: "var(--admin-text-muted)" }}>
        {c.cpu || ""} {c.mem ? `| ${c.mem}` : ""}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [d, setD] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => { setLoading(true); fetch("/api/admin/overview").then(r => r.json()).then(data => { setD(data); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { refresh(); const interval = setInterval(refresh, 10000); return () => clearInterval(interval); }, []);

  if (loading || !d) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} />
      </div>
    );
  }

  const sys = d.system || {};
  const cpu = sys.cpu || {};
  const mem = sys.memory || {};
  const disk = sys.disk || {};
  const containerData = d.containers || {};
  const containerList = Array.isArray(containerData) ? containerData : (containerData.list || []);
  const instances = d.instances || [];
  const stats = d.stats || {};

  // Generate alerts from system data
  const alerts: any[] = [];
  if (mem.percent >= 90) alerts.push({ level: "critical", message: `Memory usage critical: ${mem.percent}%` });
  else if (mem.percent >= 75) alerts.push({ level: "warning", message: `Memory usage high: ${mem.percent}%` });
  if (disk.pct >= 90) alerts.push({ level: "critical", message: `Disk usage critical: ${disk.pct}%` });
  else if (disk.pct >= 80) alerts.push({ level: "warning", message: `Disk usage high: ${disk.pct}%` });
  if (cpu.usage >= 90) alerts.push({ level: "critical", message: `CPU usage critical: ${cpu.usage}%` });
  const suspendedCount = instances.filter((i: any) => i.suspended).length;
  if (suspendedCount > 0) alerts.push({ level: "warning", message: `${suspendedCount} user(s) suspended` });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="admin-page-header !mb-0">
          <h1>Command Center</h1>
          <p>Platform overview and system health</p>
        </div>
        <button onClick={refresh} className="admin-btn flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2 mb-6">
          {alerts.map((a, i) => {
            const cfg: Record<string, any> = {
              critical: { icon: AlertTriangle, bg: "#FFEBEA", border: "#FFC8C4", color: "#CC1F11" },
              warning: { icon: AlertCircle, bg: "#FFF4E0", border: "#FFE0A0", color: "#956B08" },
              info: { icon: Info, bg: "#E8F0FE", border: "#B8D4FE", color: "#1A56DB" },
            };
            const c = cfg[a.level] || cfg.info;
            const Icon = c.icon;
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                <Icon className="w-4 h-4 shrink-0" style={{ color: c.color }} />
                <span className="text-[13px] font-medium" style={{ color: c.color }}>{a.message}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* System Gauges */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <GaugeRing pct={cpu.usage || 0} label="CPU" detail={`${cpu.count || "?"} cores \u2014 Load: ${cpu.load?.["1m"] || "?"}`} color="#0071E3" />
        <GaugeRing pct={mem.percent || 0} label="Memory" detail={`${mem.usedHuman || "?"} / ${mem.totalHuman || "?"}`} color="#AF52DE" />
        <GaugeRing pct={disk.pct || 0} label="Disk" detail={`${disk.used || "?"} / ${disk.total || "?"}`} color="#FF9F0A" />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total Users" value={stats.totalUsers || 0} color="#0071E3" />
        <StatCard icon={Bot} label="Active Agents" value={stats.activeUsers || 0} color="#AF52DE" />
        <StatCard icon={MessageSquare} label="Messages Today" value={stats.todayMessages || 0} change={stats.weekMessages ? `${stats.weekMessages} this week` : undefined} changeType="up" color="#30B850" />
        <StatCard icon={DollarSign} label="Credit Balance" value={`$${(stats.totalCreditBalance || 0).toFixed(2)}`} color="#FF9F0A" />
      </div>

      {/* Containers + Instances */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h2 className="text-base font-semibold mb-3" style={{ color: "var(--admin-text)" }}>
            Containers <span className="text-[12px] font-normal" style={{ color: "var(--admin-text-muted)" }}>({containerData.running || containerList.filter((c: any) => c.running).length}/{containerList.length})</span>
          </h2>
          <div className="space-y-2">
            {containerList.map((c: any, i: number) => <ContainerCard key={i} c={c} />)}
          </div>
        </div>

        <div>
          <h2 className="text-base font-semibold mb-3" style={{ color: "var(--admin-text)" }}>Instances</h2>
          <div className="admin-card overflow-hidden">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>Messages</th>
                  <th>Plan</th>
                </tr>
              </thead>
              <tbody>
                {instances.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-8" style={{ color: "var(--admin-text-muted)" }}>No instances yet</td></tr>
                ) : instances.slice(0, 8).map((inst: any) => (
                  <tr key={inst.id}>
                    <td>
                      <div className="font-medium text-[13px]">{inst.agentName || "ClawdOS"}</div>
                      <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{inst.email}</div>
                    </td>
                    <td>
                      <span className={`admin-badge ${inst.status === "active" ? "admin-badge-green" : inst.status === "suspended" ? "admin-badge-red" : "admin-badge-gray"}`}>
                        {inst.status}
                      </span>
                    </td>
                    <td className="font-mono text-[12px]">{inst.totalMessages || 0}</td>
                    <td>
                      <span className="admin-badge admin-badge-gray">
                        {inst.plan}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* DB + Quick Info */}
      {d.database && (
        <div className="admin-card p-4 text-[13px]" style={{ color: "var(--admin-text-muted)" }}>
          Database: {d.database.sizeHuman} | {stats.totalMessages || 0} messages | {stats.totalConversations || 0} conversations | ${(stats.totalCreditsAdded || 0).toFixed(2)} total credits added
        </div>
      )}
    </div>
  );
}
