"use client";
import { useEffect, useState } from "react";
import { Cpu, HardDrive, Server, Clock, RefreshCw, RotateCcw, Trash2, Activity, Loader2, Wifi } from "lucide-react";

function fmtUptime(s: string | number) {
  if (typeof s === "string") return s;
  const d = Math.floor(Number(s)/86400), h = Math.floor((Number(s)%86400)/3600), m = Math.floor((Number(s)%3600)/60);
  return d > 0 ? `${d}d ${h}h ${m}m` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function GaugeRing({ pct, label, detail, color }: { pct: number; label: string; detail: string; color: string }) {
  const r = 40, c = 2 * Math.PI * r, fill = c * (1 - pct / 100);
  const ringColor = pct >= 90 ? "#ef4444" : pct >= 75 ? "#f59e0b" : color;
  return (
    <div className="admin-card p-4 text-center">
      <div className="relative w-24 h-24 mx-auto">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="7" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={ringColor} strokeWidth="7" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={fill} className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold" style={{ color: ringColor }}>{pct}%</span>
        </div>
      </div>
      <p className="text-sm font-semibold mt-2" style={{ color: "var(--admin-text)" }}>{label}</p>
      <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{detail}</p>
    </div>
  );
}

export default function AdminSystemPage() {
  const [sys, setSys] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const refresh = () => {
    setLoading(true);
    fetch("/api/admin/system").then(r => r.json()).then(d => { setSys(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { refresh(); const i = setInterval(refresh, 15000); return () => clearInterval(i); }, []);

  const execAction = async (action: string, target?: string) => {
    setActionLoading(target || action);
    try {
      const res = await fetch("/api/admin/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, target }) });
      const data = await res.json();
      showToast(data.output || data.message || "Done");
      refresh();
    } catch (_e) { showToast("Failed"); }
    setActionLoading(null);
  };

  if (loading && !sys) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>;

  const srv = sys?.server || {};
  const disk = sys?.disk || {};
  const containers = sys?.containers || [];

  return (
    <div>
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-[13px] font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">System Health</h1>
          <p className="admin-page-subtitle">{srv.hostname || "Server"}  -  {srv.platform} {srv.arch}  -  up {fmtUptime(srv.uptimeHuman || srv.uptime || 0)}</p>
        </div>
        <button onClick={refresh} className="admin-btn admin-btn-secondary" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <GaugeRing pct={srv.memoryPercent || 0} label="Memory" detail={`${srv.memUsedHuman || "?"} / ${srv.memTotalHuman || "?"}`} color="#3b82f6" />
        <GaugeRing pct={disk.percent || 0} label="Disk" detail={`${disk.used || "?"} / ${disk.total || "?"}`} color="#10b981" />
        <GaugeRing pct={srv.cpuUsagePercent || 0} label="CPU" detail={`${srv.cpuCount || "?"} cores  -  Load: ${Array.isArray(srv.cpuLoad) ? srv.cpuLoad.map((v: number) => v?.toFixed?.(2) || v).join(" / ") : (srv.loadAvg?.["1m"] || "?")}`} color="#8b5cf6" />
        <div className="admin-card p-4 text-center">
          <Server className="w-8 h-8 mx-auto mb-2" style={{ color: "var(--admin-accent)" }} />
          <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{containers.length}</p>
          <p className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>Containers</p>
          <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{containers.filter((c: any) => c.running).length} running</p>
        </div>
      </div>

      {/* CPU Info */}
      <div className="admin-card p-4 mb-6">
        <h3 className="text-[13px] font-semibold mb-2" style={{ color: "var(--admin-text)" }}>
          <Cpu className="w-4 h-4 inline mr-1" />{srv.cpuModel || "CPU"}
        </h3>
        <div className="text-[12px]" style={{ color: "var(--admin-text-muted)" }}>
          Node {srv.nodeVersion || "?"} | Load Average: {Array.isArray(srv.cpuLoad) ? srv.cpuLoad.map((v: number) => v?.toFixed?.(2) || v).join(" / ") : "?"}
        </div>
      </div>

      {/* Containers */}
      <h3 className="text-[14px] font-semibold mb-3" style={{ color: "var(--admin-text)" }}>Containers</h3>
      <div className="admin-card overflow-hidden mb-6">
        <table className="admin-table w-full">
          <thead>
            <tr>
              <th>Name</th><th>Status</th><th>CPU</th><th>Memory</th><th>Net I/O</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {containers.map((c: any) => (
              <tr key={c.name}>
                <td>
                  <span className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{c.name}</span>
                  {c.image && <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{c.image}</div>}
                </td>
                <td>
                  <span className={c.running ? "admin-badge admin-badge-green" : "admin-badge admin-badge-red"}>
                    {c.running ? "Running" : c.state || c.status || "Stopped"}
                  </span>
                </td>
                <td className="font-mono text-[12px]">{c.cpu || " - "}</td>
                <td className="font-mono text-[12px]">{c.mem || " - "}<br /><span className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{c.memPct || ""}</span></td>
                <td className="font-mono text-[12px]">{c.net || " - "}</td>
                <td>
                  <button onClick={() => execAction("restart", c.name)} disabled={actionLoading === c.name} className="admin-btn admin-btn-secondary text-[11px] py-1 px-2">
                    <RotateCcw className={`w-3 h-3 ${actionLoading === c.name ? "animate-spin" : ""}`} /> Restart
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Docker Disk */}
      {sys?.dockerDisk?.length > 0 && (
        <>
          <h3 className="text-[14px] font-semibold mb-3" style={{ color: "var(--admin-text)" }}>Docker Disk Usage</h3>
          <div className="admin-card overflow-hidden mb-6">
            <table className="admin-table w-full">
              <thead><tr><th>Type</th><th>Count</th><th>Size</th><th>Reclaimable</th></tr></thead>
              <tbody>
                {sys.dockerDisk.map((d: any) => (
                  <tr key={d.type}>
                    <td className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{d.type}</td>
                    <td className="text-[12px]">{d.count}</td>
                    <td className="text-[12px] font-mono">{d.size}</td>
                    <td className="text-[12px] font-mono">{d.reclaimable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Quick Actions */}
      <div className="flex gap-3">
        <button onClick={() => execAction("prune")} disabled={!!actionLoading} className="admin-btn admin-btn-secondary text-[12px]">
          <Trash2 className="w-3.5 h-3.5" /> Docker Prune
        </button>
      </div>
    </div>
  );
}
