"use client";
import { useState, useEffect, useRef } from "react";
import { Activity, MessageSquare, UserPlus, DollarSign, RefreshCw, Clock, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  message: { icon: MessageSquare, color: "text-blue-400", bg: "bg-blue-500/10" },
  signup: { icon: UserPlus, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  credit: { icon: DollarSign, color: "text-amber-400", bg: "bg-amber-500/10" },
};

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
}

export default function LiveActivityPage() {
  const [feed, setFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filter, setFilter] = useState("all");
  const intervalRef = useRef<any>(null);

  const fetchActivity = async () => {
    try {
      const res = await fetch("/api/admin/activity?limit=100");
      const data = await res.json();
      setFeed(data.feed || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchActivity(); }, []);
  useEffect(() => {
    if (autoRefresh) { intervalRef.current = setInterval(fetchActivity, 5000); }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoRefresh]);

  const filtered = filter === "all" ? feed : feed.filter(f => f.type === filter);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
            <Activity className="w-5 h-5 text-jarvis-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary tracking-tight">Live Activity</h1>
            <p className="text-body-sm text-jarvis-text-muted">Real-time platform activity feed</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setAutoRefresh(!autoRefresh)}
            className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium border", autoRefresh ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" : "border-white/[0.06] text-jarvis-text-muted")}>
            {autoRefresh && <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5" />}
            {autoRefresh ? "Live" : "Paused"}
          </button>
          <button onClick={fetchActivity} className="p-2 rounded-lg hover:bg-white/[0.04]">
            <RefreshCw className={cn("w-4 h-4 text-jarvis-text-muted", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1">
        {["all", "message", "signup", "credit"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium capitalize",
              filter === f ? "bg-jarvis-accent/10 text-jarvis-accent" : "text-jarvis-text-muted hover:bg-white/[0.04]")}>
            {f}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-1">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-center py-20 text-jarvis-text-muted text-sm">No activity yet</p>
        ) : filtered.map((item, i) => {
          const cfg = typeConfig[item.type] || typeConfig.message;
          const Icon = cfg.icon;
          return (
            <div key={i} className="flex items-start gap-3 px-4 py-3 rounded-xl hover:bg-white/[0.02] transition-colors group">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", cfg.bg)}>
                <Icon className={cn("w-4 h-4", cfg.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-jarvis-text-primary">{item.user || "Unknown"}</span>
                  <span className="text-[10px] text-jarvis-text-muted">{item.detail}</span>
                </div>
                {item.extra && <p className="text-[10px] text-jarvis-text-muted/60 mt-0.5 truncate">{item.extra}</p>}
              </div>
              <span className="text-[10px] text-jarvis-text-muted/50 flex-shrink-0">{timeAgo(item.time)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
