"use client";
import { useEffect, useState } from "react";
import { Cpu, HardDrive, Server, Clock, RefreshCw, Terminal, Database, RotateCcw, Trash2, Activity, Loader2 } from "lucide-react";

function fmtBytes(b: number) { const g = b/(1024*1024*1024); return g >= 1 ? `${g.toFixed(1)} GB` : `${(b/(1024*1024)).toFixed(0)} MB`; }
function fmtUptime(s: number) { const d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60); return d>0?`${d}d ${h}h ${m}m`:h>0?`${h}h ${m}m`:`${m}m`; }

export default function AdminSystemPage() {
  const [sys, setSys] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [logTarget, setLogTarget] = useState<string | null>(null);
  const [logContent, setLogContent] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const refresh = () => {
    setLoading(true);
    fetch("/api/admin/system").then(r => r.json()).then(d => { setSys(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);

  const execAction = async (action: string, target?: string) => {
    setActionLoading(target || action);
    try {
      const res = await fetch("/api/admin/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, target }) });
      const data = await res.json();
      if (action === "logs") { setLogContent(data.logs || "No logs"); setLogTarget(target || null); }
      else { showToast(data.output || "Done"); refresh(); }
    } catch { showToast("Failed"); }
    setActionLoading(null);
  };

  if (loading && !sys) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm animate-fade-in">{toast}</div>}
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-jarvis-text-primary">System</h1><p className="text-jarvis-text-secondary text-sm mt-1">Server health, containers, and logs</p></div>
        <button onClick={refresh} className="flex items-center gap-2 px-4 py-2 glass glass-hover rounded-xl text-sm text-jarvis-text-primary"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
      </div>

      {sys?.server && (<>
        {/* Server stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-strong p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><Cpu className="w-5 h-5 text-blue-400" /><span className="text-sm font-medium text-jarvis-text-primary">CPU</span></div>
            <p className="text-lg font-bold text-jarvis-text-primary">{sys.server.cpuCount} cores</p>
            <p className="text-xs text-jarvis-text-muted mt-1">{sys.server.cpuModel}</p>
            <p className="text-xs text-jarvis-text-muted mt-0.5">Load: {sys.server.loadAvg?.["1m"]} / {sys.server.loadAvg?.["5m"]} / {sys.server.loadAvg?.["15m"]}</p>
          </div>
          <div className="glass-strong p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><HardDrive className="w-5 h-5 text-emerald-400" /><span className="text-sm font-medium text-jarvis-text-primary">Memory</span></div>
            <p className="text-lg font-bold text-jarvis-text-primary">{fmtBytes(sys.server.usedMemory)} / {fmtBytes(sys.server.totalMemory)}</p>
            <div className="mt-2 h-2 bg-white/[0.06] rounded-full overflow-hidden"><div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${sys.server.memoryPercent}%` }} /></div>
            <p className="text-xs text-jarvis-text-muted mt-1">{sys.server.memoryPercent}% used</p>
          </div>
          <div className="glass-strong p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><Database className="w-5 h-5 text-purple-400" /><span className="text-sm font-medium text-jarvis-text-primary">Disk</span></div>
            <p className="text-lg font-bold text-jarvis-text-primary">{sys.disk?.used} / {sys.disk?.total}</p>
            <div className="mt-2 h-2 bg-white/[0.06] rounded-full overflow-hidden"><div className="h-full bg-purple-400 rounded-full transition-all" style={{ width: `${sys.disk?.percent || 0}%` }} /></div>
            <p className="text-xs text-jarvis-text-muted mt-1">{sys.disk?.percent}% used · {sys.disk?.available} free</p>
          </div>
          <div className="glass-strong p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><Clock className="w-5 h-5 text-amber-400" /><span className="text-sm font-medium text-jarvis-text-primary">Uptime</span></div>
            <p className="text-lg font-bold text-jarvis-text-primary">{fmtUptime(sys.server.uptime)}</p>
            <p className="text-xs text-jarvis-text-muted mt-1">Node {sys.server.nodeVersion} · {sys.server.platform}/{sys.server.arch}</p>
          </div>
        </div>

        {/* Containers — with real CPU & memory from docker stats */}
        <div className="glass-strong p-6 rounded-2xl mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-jarvis-text-primary">Containers ({sys.containers?.length || 0})</h2>
            <button onClick={() => execAction("prune")} className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.06] text-jarvis-text-muted hover:bg-white/[0.1] flex items-center gap-1"><Trash2 className="w-3 h-3" /> Prune</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Container</th>
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Status</th>
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">CPU</th>
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Memory</th>
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Network I/O</th>
                  <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">PIDs</th>
                  <th className="text-right px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(sys.containers || []).map((c: any) => (
                  <tr key={c.name} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-all">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${c.running ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                        <div>
                          <p className="text-sm font-medium text-jarvis-text-primary">{c.name}</p>
                          <p className="text-[10px] text-jarvis-text-muted">{c.image}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3"><span className="text-xs text-jarvis-text-secondary">{c.status}</span></td>
                    <td className="px-3 py-3"><span className="text-xs font-mono text-jarvis-text-primary">{c.cpu}</span></td>
                    <td className="px-3 py-3">
                      <span className="text-xs font-mono text-jarvis-text-primary">{c.mem}</span>
                      {c.memPerc && c.memPerc !== "0%" && <span className="text-[10px] text-jarvis-text-muted ml-1">({c.memPerc})</span>}
                    </td>
                    <td className="px-3 py-3"><span className="text-xs font-mono text-jarvis-text-muted">{c.net}</span></td>
                    <td className="px-3 py-3"><span className="text-xs text-jarvis-text-muted">{c.pids}</span></td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => execAction("logs", c.name)} className="px-2 py-1 rounded-lg hover:bg-white/[0.06] text-[10px] text-jarvis-text-muted flex items-center gap-1"><Terminal className="w-3 h-3" /> Logs</button>
                        <button onClick={() => execAction("restart", c.name)} disabled={actionLoading === c.name}
                          className="px-2 py-1 rounded-lg hover:bg-white/[0.06] text-[10px] text-jarvis-text-muted flex items-center gap-1">
                          <RotateCcw className={`w-3 h-3 ${actionLoading === c.name ? "animate-spin" : ""}`} /> Restart
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Docker Disk */}
        {sys.dockerDisk?.length > 0 && (
          <div className="glass-strong p-6 rounded-2xl mb-8">
            <h2 className="text-lg font-semibold text-jarvis-text-primary mb-4">Docker Disk Usage</h2>
            <div className="space-y-2">
              {sys.dockerDisk.map((d: any) => (
                <div key={d.type} className="flex items-center justify-between px-4 py-2 bg-white/[0.03] rounded-xl">
                  <span className="text-sm text-jarvis-text-primary">{d.type}</span>
                  <div className="flex items-center gap-4 text-xs text-jarvis-text-muted">
                    <span>Count: {d.count}</span><span>Size: {d.size}</span><span>Reclaimable: {d.reclaimable}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Logs viewer */}
        {logTarget && (
          <div className="glass-strong p-6 rounded-2xl mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-jarvis-text-primary">Logs: {logTarget}</h2>
              <button onClick={() => setLogTarget(null)} className="text-xs text-jarvis-text-muted hover:text-jarvis-text-primary">Close</button>
            </div>
            <pre className="text-xs text-jarvis-text-secondary bg-black/50 rounded-xl p-4 overflow-x-auto max-h-80 overflow-y-auto font-mono whitespace-pre-wrap">{logContent}</pre>
          </div>
        )}

        {/* OpenClaw Logs */}
        <div className="glass-strong p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-jarvis-text-primary mb-4">OpenClaw Gateway Logs</h2>
          <pre className="text-xs text-jarvis-text-secondary bg-black/50 rounded-xl p-4 overflow-x-auto max-h-60 overflow-y-auto font-mono whitespace-pre-wrap">{sys.logs?.openclaw || "No logs available"}</pre>
        </div>
      </>)}
    </div>
  );
}
