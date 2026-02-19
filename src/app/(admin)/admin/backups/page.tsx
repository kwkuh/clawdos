"use client";
import { useState, useEffect } from "react";
import { HardDrive, Download, Play, Clock, Loader2, Check, Database, Settings, Server } from "lucide-react";
import { cn } from "@/lib/utils";

function fmtBytes(b: number) { if (!b) return "0 B"; if (b < 1024) return b + " B"; if (b < 1048576) return (b / 1024).toFixed(1) + " KB"; return (b / 1048576).toFixed(1) + " MB"; }

export default function BackupsPage() {
  const [data, setData] = useState<any>({ backups: [] });
  const [loading, setLoading] = useState(true);
  const [backing, setBacking] = useState(false);

  useEffect(() => {
    fetch("/api/admin/backups").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const backupNow = async () => {
    setBacking(true);
    await fetch("/api/admin/backups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "backup_now" }) });
    setBacking(false);
    // Refresh
    const res = await fetch("/api/admin/backups");
    setData(await res.json());
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
            <HardDrive className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">Backups</h1>
            <p className="text-body-sm text-jarvis-text-muted">{data.backups?.length || 0} backups available</p>
          </div>
        </div>
        <button onClick={backupNow} disabled={backing}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jarvis-accent/10 text-jarvis-accent text-xs font-medium hover:bg-jarvis-accent/20 disabled:opacity-50">
          {backing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />} Backup Now
        </button>
      </div>

      {/* Cron Status */}
      <div className={cn("flex items-center gap-3 px-4 py-3 rounded-xl border",
        data.cronActive ? "bg-emerald-500/[0.05] border-emerald-500/10" : "bg-amber-500/[0.05] border-amber-500/10")}>
        <Clock className={cn("w-4 h-4", data.cronActive ? "text-emerald-400" : "text-amber-400")} />
        <div>
          <p className={cn("text-xs font-medium", data.cronActive ? "text-emerald-400" : "text-amber-400")}>
            {data.cronActive ? "Automated Backups Active" : "No Automated Backup Schedule"}
          </p>
          {data.cronLine && <p className="text-[10px] text-jarvis-text-muted font-mono mt-0.5">{data.cronLine}</p>}
        </div>
      </div>

      {/* Backup List */}
      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="space-y-3">
          {data.backups?.map((b: any) => (
            <div key={b.date} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <HardDrive className="w-4 h-4 text-blue-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-jarvis-text-primary">{b.date}</h3>
                    <p className="text-[10px] text-jarvis-text-muted">{fmtBytes(b.totalSize)} · {b.files?.length || 0} files</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {b.hasDb && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center gap-1"><Database className="w-3 h-3" /> DB</span>}
                  {b.hasOpenClaw && <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 flex items-center gap-1"><Server className="w-3 h-3" /> OpenClaw</span>}
                  {b.hasSettings && <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 flex items-center gap-1"><Settings className="w-3 h-3" /> Config</span>}
                </div>
              </div>
              <div className="space-y-1">
                {b.files?.map((f: any) => (
                  <div key={f.name} className="flex items-center justify-between px-3 py-1.5 bg-white/[0.02] rounded-lg">
                    <span className="text-[10px] font-mono text-jarvis-text-secondary">{f.name}</span>
                    <span className="text-[10px] text-jarvis-text-muted">{fmtBytes(f.size)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
