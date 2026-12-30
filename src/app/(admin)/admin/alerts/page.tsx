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
    critical: { icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
    warning: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
    info: { icon: Info, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clawdos-accent/20 to-clawdos-accent/5 flex items-center justify-center">
          <Bell className="w-5 h-5 text-clawdos-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight">Alerts & Events</h1>
          <p className="text-body-sm text-[#9B9B9B]">System health alerts and event log</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Critical", count: critical.length, color: "text-red-600", bg: "bg-red-50" },
          { label: "Warnings", count: warnings.length, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Info", count: info.length, color: "text-blue-600", bg: "bg-blue-50" },
        ].map(s => (
          <div key={s.label} className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-5 text-center">
            <p className={cn("text-3xl font-bold", s.count > 0 ? s.color : "text-[#9B9B9B]")}>{s.count}</p>
            <p className="text-xs text-[#9B9B9B] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-[#9B9B9B]" /></div> : (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <p className="text-[#1A1A1A] font-semibold">All Clear</p>
              <p className="text-xs text-[#9B9B9B] mt-1">No active alerts</p>
            </div>
          ) : alerts.map((alert: any, i: number) => {
            const cfg = levelConfig[alert.level] || levelConfig.info;
            const Icon = cfg.icon;
            return (
              <div key={i} className={cn("flex items-start gap-4 px-5 py-4 rounded-xl border", cfg.bg, cfg.border)}>
                <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", cfg.color)} />
                <div className="flex-1">
                  <p className={cn("text-sm font-semibold", cfg.color)}>{alert.title}</p>
                  <p className="text-xs text-[#9B9B9B] mt-0.5">{alert.detail}</p>
                </div>
                <span className="text-[10px] text-[#9B9B9B] flex-shrink-0"><Clock className="w-3 h-3 inline mr-0.5" />Now</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
