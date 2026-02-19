"use client";
import { useState, useEffect } from "react";
import { Server, RefreshCw, Loader2, RotateCcw, Terminal, Trash2, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ContainersPage() {
  const [data, setData] = useState<any>({ containers: [], disk: [] });
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<{ container: string; lines: string[] } | null>(null);
  const [actionLoading, setActionLoading] = useState("");

  const fetchData = async () => {
    const res = await fetch("/api/admin/containers");
    setData(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchData(); const i = setInterval(fetchData, 10000); return () => clearInterval(i); }, []);

  const restart = async (name: string) => {
    setActionLoading(name);
    await fetch("/api/admin/containers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "restart", container: name }) });
    setActionLoading("");
    fetchData();
  };

  const viewLogs = async (name: string) => {
    const res = await fetch("/api/admin/containers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logs", container: name }) });
    const d = await res.json();
    setLogs({ container: name, lines: d.logs || [] });
  };

  const prune = async () => {
    if (!confirm("Remove unused Docker resources?")) return;
    await fetch("/api/admin/containers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "prune" }) });
    fetchData();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
            <Server className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">Containers</h1>
            <p className="text-body-sm text-[#9B9B9B]">Docker container management and monitoring</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={prune} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-[#9B9B9B] hover:bg-black/[0.04]">
            <Trash2 className="w-3.5 h-3.5" /> Prune
          </button>
          <button onClick={fetchData} className="p-2 rounded-lg hover:bg-black/[0.04]">
            <RefreshCw className={cn("w-4 h-4 text-[#9B9B9B]", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Container Cards */}
      <div className="space-y-3">
        {data.containers.map((c: any) => (
          <div key={c.name} className={cn("bg-white/[0.02] border rounded-2xl p-5", c.running ? "border-black/[0.08]" : "border-red-200")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn("w-2.5 h-2.5 rounded-full", c.running ? "bg-emerald-400" : "bg-red-400")} />
                <div>
                  <h3 className="text-sm font-semibold text-[#1A1A1A]">{c.name}</h3>
                  <p className="text-[10px] text-[#9B9B9B]">{c.image} · {c.status}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {c.cpu && <div className="text-center"><p className="text-xs font-mono text-[#1A1A1A]">{c.cpu}</p><p className="text-[8px] text-[#9B9B9B]">CPU</p></div>}
                {c.mem && <div className="text-center"><p className="text-xs font-mono text-[#1A1A1A]">{c.mem}</p><p className="text-[8px] text-[#9B9B9B]">MEMORY</p></div>}
                {c.net && <div className="text-center"><p className="text-xs font-mono text-[#1A1A1A]">{c.net}</p><p className="text-[8px] text-[#9B9B9B]">NET I/O</p></div>}
                <div className="flex gap-1 ml-2">
                  <button onClick={() => viewLogs(c.name)} className="p-1.5 rounded-lg hover:bg-black/[0.05]" title="View Logs">
                    <Terminal className="w-3.5 h-3.5 text-[#9B9B9B]" />
                  </button>
                  <button onClick={() => restart(c.name)} disabled={actionLoading === c.name} className="p-1.5 rounded-lg hover:bg-black/[0.05]" title="Restart">
                    {actionLoading === c.name ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9B9B9B]" /> : <RotateCcw className="w-3.5 h-3.5 text-[#9B9B9B]" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Docker Disk */}
      {data.disk.length > 0 && (
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2"><HardDrive className="w-4 h-4" /> Docker Disk Usage</h3>
          <div className="grid grid-cols-4 gap-3">
            {data.disk.map((d: any) => (
              <div key={d.type} className="text-center py-3 px-2 bg-white/[0.02] rounded-xl">
                <p className="text-xs font-bold text-[#1A1A1A]">{d.size}</p>
                <p className="text-[10px] text-[#9B9B9B]">{d.type} ({d.count})</p>
                <p className="text-[9px] text-[#9B9B9B]/50">Reclaimable: {d.reclaimable}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Viewer */}
      {logs && (
        <div className="bg-[#F7F7F8] border border-black/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-2"><Terminal className="w-4 h-4" /> {logs.container}</h3>
            <button onClick={() => setLogs(null)} className="text-xs text-[#9B9B9B] hover:text-[#1A1A1A]">Close</button>
          </div>
          <pre className="text-[10px] font-mono text-[#9B9B9B]/80 max-h-80 overflow-y-auto leading-relaxed whitespace-pre-wrap">
            {logs.lines.join("\n")}
          </pre>
        </div>
      )}
    </div>
  );
}
