"use client";

import { useState, useEffect, useCallback } from "react";
import { Activity, Users, Shield, Search, RefreshCw, ChevronLeft, ChevronRight, MessageSquare, CreditCard, UserPlus, Settings, Download } from "lucide-react";

const ACTOR_COLORS: Record<string, string> = {
  admin: "#7C3AED", user: "#0EA5E9", system: "#6B7280",
};

function ActionBadge({ action }: { action: string }) {
  const color = action.startsWith("admin") ? "#7C3AED" : action === "signup" ? "#059669" : action === "message" ? "#0EA5E9" : action.startsWith("credit") ? "#D97706" : "#6B7280";
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: color + "18", color }}>{action}</span>;
}

export default function ActivityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [feed, setFeed] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [actorType, setActorType] = useState("");
  const [since, setSince] = useState("");
  const [mode, setMode] = useState<"structured" | "feed">("structured");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ limit: "100", page: String(page) });
      if (search) p.set("search", search);
      if (actorType) p.set("actorType", actorType);
      if (since) p.set("since", new Date(since).toISOString());
      const res = await fetch(`/api/admin/activity?${p}`);
      const data = await res.json();
      if (data.logs !== undefined) {
        setMode("structured"); setLogs(data.logs || []); setTotal(data.total || 0); setPages(data.pages || 1);
      } else {
        setMode("feed"); setFeed(data.feed || []); setTotal(data.total || 0);
      }
    } finally { setLoading(false); }
  }, [page, search, actorType, since]);

  useEffect(() => { load(); }, [load]);

  const fmt = (ts: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(new Date(ts));

  async function dl() {
    const res = await fetch("/api/admin/export?type=activity&format=csv");
    if (!res.ok) { alert("Export failed (ActivityLog table may not exist yet)"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `clawdos-activity-${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const feedTypeIcon: Record<string, any> = { message: MessageSquare, signup: UserPlus, credit: CreditCard };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Activity Log</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            {mode === "structured" ? `Full admin & user event log * ${total.toLocaleString()} events` : "Live feed of messages, signups, and credit events"}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} disabled={loading} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", color: "var(--admin-text-secondary)", border: "1px solid var(--admin-border)" }}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />Refresh
          </button>
          <button onClick={dl} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium" style={{ background: "var(--admin-accent)", color: "white" }}>
            <Download className="w-3.5 h-3.5" />Export CSV
          </button>
        </div>
      </div>

      <div className="admin-card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "var(--admin-text-muted)" }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search action, details, email..." className="w-full pl-9 pr-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }} />
          </div>
          <select value={actorType} onChange={e => { setActorType(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }}>
            <option value="">All actors</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="system">System</option>
          </select>
          <input type="date" value={since} onChange={e => { setSince(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }} />
          {(search || actorType || since) && (
            <button onClick={() => { setSearch(""); setActorType(""); setSince(""); setPage(1); }} className="px-3 py-2 rounded-lg text-sm" style={{ color: "var(--admin-accent)" }}>Clear</button>
          )}
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><RefreshCw className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>
        ) : mode === "structured" ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                    {["Time","Actor","Identity","Action","Target","Details","IP"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--admin-text-muted)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-16 text-sm" style={{ color: "var(--admin-text-muted)" }}>No activity events yet. Events are recorded once the ActivityLog migration runs.</td></tr>
                  ) : logs.map((log: any) => (
                    <tr key={log.id} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                      <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--admin-text-muted)" }}>{fmt(log.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: (ACTOR_COLORS[log.actorType] || "#6B7280") + "18", color: ACTOR_COLORS[log.actorType] || "#6B7280" }}>{log.actorType}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium" style={{ color: "var(--admin-text)" }}>
                          {log.actorType === "admin" ? log.admin?.user?.name || log.admin?.user?.email : log.user?.name || log.user?.email || " - "}
                        </div>
                        {log.actorType !== "admin" && log.user?.email && <div className="text-xs" style={{ color: "var(--admin-text-muted)" }}>{log.user.email}</div>}
                      </td>
                      <td className="px-4 py-3"><ActionBadge action={log.action} /></td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                        {log.targetType ? <>{log.targetType}{log.targetId && <span className="ml-1 font-mono opacity-60">{log.targetId.slice(0,8)}</span>}</> : " - "}
                      </td>
                      <td className="px-4 py-3 text-xs max-w-[240px] truncate" style={{ color: "var(--admin-text-secondary)" }} title={log.details}>{log.details || " - "}</td>
                      <td className="px-4 py-3 text-xs font-mono" style={{ color: "var(--admin-text-muted)" }}>{log.ip || " - "}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid var(--admin-border)" }}>
                <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Page {page} of {pages} * {total.toLocaleString()} events</p>
                <div className="flex gap-1">
                  <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="p-1.5 rounded-lg disabled:opacity-30" style={{ border: "1px solid var(--admin-border)" }}><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages} className="p-1.5 rounded-lg disabled:opacity-30" style={{ border: "1px solid var(--admin-border)" }}><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--admin-border)" }}>
            {feed.length === 0 ? (
              <div className="text-center py-16 text-sm" style={{ color: "var(--admin-text-muted)" }}>No activity</div>
            ) : feed.map((item: any, i: number) => {
              const Icon = feedTypeIcon[item.type] || Activity;
              return (
                <div key={i} className="flex items-start gap-3 px-4 py-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "var(--admin-bg)" }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: "var(--admin-accent)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate" style={{ color: "var(--admin-text)" }}>{item.user || "Unknown"}</span>
                      <ActionBadge action={item.type} />
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>{item.detail}</p>
                    {item.extra && <p className="text-xs mt-0.5 truncate" style={{ color: "var(--admin-text-muted)" }}>{item.extra}</p>}
                  </div>
                  <span className="text-xs flex-shrink-0" style={{ color: "var(--admin-text-muted)" }}>{fmt(item.time)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
