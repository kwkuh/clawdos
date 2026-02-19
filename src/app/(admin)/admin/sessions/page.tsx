"use client";
import { useState, useEffect } from "react";
import { Radio, Clock, MessageSquare, User, Loader2, RefreshCw, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + "m ago"; if (s < 86400) return Math.floor(s / 3600) + "h ago"; return Math.floor(s / 86400) + "d ago";
}

export default function SessionsPage() {
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/sessions");
    setData(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchSessions(); const i = setInterval(fetchSessions, 10000); return () => clearInterval(i); }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
            <Radio className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">Active Sessions</h1>
            <p className="text-body-sm text-jarvis-text-muted">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1" />
              {data.activeCount || 0} active now · {data.recentCount || 0} in last 24h
            </p>
          </div>
        </div>
        <button onClick={fetchSessions} className="p-2 rounded-lg hover:bg-white/[0.04]">
          <RefreshCw className={cn("w-4 h-4 text-jarvis-text-muted", loading && "animate-spin")} />
        </button>
      </div>

      {/* Active Sessions */}
      <div>
        <h2 className="text-xs font-semibold text-jarvis-text-secondary mb-3 uppercase tracking-wider">Active Now</h2>
        {loading ? <Loader2 className="w-5 h-5 animate-spin text-jarvis-text-muted mx-auto" /> : (data.active || []).length === 0 ? (
          <div className="text-center py-12 bg-white/[0.02] rounded-2xl border border-white/[0.06]">
            <Radio className="w-8 h-8 text-jarvis-text-muted/30 mx-auto mb-2" />
            <p className="text-sm text-jarvis-text-muted">No active sessions</p>
          </div>
        ) : (
          <div className="space-y-2">
            {(data.active || []).map((s: any) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-4 bg-emerald-500/[0.03] border border-emerald-500/10 rounded-xl">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-jarvis-text-primary truncate">{s.title || "Untitled"}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[10px] text-jarvis-text-muted flex items-center gap-1"><User className="w-3 h-3" />{s.userName || s.userEmail}</span>
                    <span className="text-[10px] text-jarvis-text-muted flex items-center gap-1"><MessageSquare className="w-3 h-3" />{s.messageCount} msgs</span>
                    {s.lastModel && <span className="text-[10px] text-jarvis-text-muted flex items-center gap-1"><Zap className="w-3 h-3" />{s.lastModel}</span>}
                  </div>
                </div>
                <span className="text-[10px] text-jarvis-text-muted">{s.lastMessageAt ? timeAgo(s.lastMessageAt) : "—"}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      <div>
        <h2 className="text-xs font-semibold text-jarvis-text-secondary mb-3 uppercase tracking-wider">Last 24 Hours</h2>
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/[0.06]">
              <th className="px-4 py-2.5 text-left text-[10px] text-jarvis-text-muted uppercase">Session</th>
              <th className="px-4 py-2.5 text-left text-[10px] text-jarvis-text-muted uppercase">User</th>
              <th className="px-4 py-2.5 text-center text-[10px] text-jarvis-text-muted uppercase">Messages</th>
              <th className="px-4 py-2.5 text-right text-[10px] text-jarvis-text-muted uppercase">Last Active</th>
            </tr></thead>
            <tbody>
              {(data.recent || []).map((s: any) => (
                <tr key={s.id} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                  <td className="px-4 py-2.5 text-xs text-jarvis-text-primary truncate max-w-xs">{s.title || "Untitled"}</td>
                  <td className="px-4 py-2.5 text-[11px] text-jarvis-text-secondary">{s.userName || s.userEmail}</td>
                  <td className="px-4 py-2.5 text-center text-[11px] text-jarvis-text-muted">{s.messageCount}</td>
                  <td className="px-4 py-2.5 text-right text-[10px] text-jarvis-text-muted">{timeAgo(s.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
