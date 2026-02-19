"use client";
import { useState, useEffect } from "react";
import { Bell, AlertTriangle, AlertCircle, Info, RefreshCw, Loader2, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function timeAgo(d: string | Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + "m"; if (s < 86400) return Math.floor(s / 3600) + "h"; return Math.floor(s / 86400) + "d";
}

export default function AlertsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview").then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const alerts = data?.alerts || [];
  const critical = alerts.filter((a: any) => a.level === "critical");
  const warnings = alerts.filter((a: any) => a.level === "warning");
  const info = alerts.filter((a: any) => a.level === "info");

  const levelConfig: Record<string, any> = {
    critical: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
    warning: { icon: AlertCircle, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
    info: { icon: Info, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
          <Bell className="w-5 h-5 text-jarvis-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary tracking-tight">Alerts & Events</h1>
          <p className="text-body-sm text-jarvis-text-muted">System health alerts and event log</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Critical", count: critical.length, color: "text-red-400", bg: "bg-red-500/10" },
          { label: "Warnings", count: warnings.length, color: "text-amber-400", bg: "bg-amber-500/10" },
          { label: "Info", count: info.length, color: "text-blue-400", bg: "bg-blue-500/10" },
        ].map(s => (
          <div key={s.label} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 text-center">
            <p className={cn("text-3xl font-bold", s.count > 0 ? s.color : "text-jarvis-text-muted")}>{s.count}</p>
            <p className="text-xs text-jarvis-text-muted mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted" /></div> : (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-jarvis-text-primary font-semibold">All Clear</p>
              <p className="text-xs text-jarvis-text-muted mt-1">No active alerts</p>
            </div>
          ) : alerts.map((alert: any, i: number) => {
            const cfg = levelConfig[alert.level] || levelConfig.info;
            const Icon = cfg.icon;
            return (
              <div key={i} className={cn("flex items-start gap-4 px-5 py-4 rounded-xl border", cfg.bg, cfg.border)}>
                <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", cfg.color)} />
                <div className="flex-1">
                  <p className={cn("text-sm font-semibold", cfg.color)}>{alert.title}</p>
                  <p className="text-xs text-jarvis-text-muted mt-0.5">{alert.detail}</p>
                </div>
                <span className="text-[10px] text-jarvis-text-muted flex-shrink-0"><Clock className="w-3 h-3 inline mr-0.5" />Now</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
