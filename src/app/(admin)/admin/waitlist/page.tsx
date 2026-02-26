"use client";
import { useState, useEffect, useCallback } from "react";
import { Users, Mail, Search, RefreshCw, Loader2, Send, Trash2, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight, UserPlus } from "lucide-react";

export default function WaitlistPage() {
  const [list, setList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [waitlistEnabled, setWaitlistEnabled] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ limit: "50", page: String(page) });
      if (search) p.set("search", search);
      const [listRes, settRes] = await Promise.all([
        fetch(`/api/admin/waitlist?${p}`).then(r => r.json()),
        fetch("/api/admin/settings").then(r => r.json()),
      ]);
      setList(listRes.list || []);
      setTotal(listRes.total || 0);
      setPages(listRes.pages || 1);
      setWaitlistEnabled(settRes.features?.waitlist || false);
    } finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const toggleWaitlist = async () => {
    const res = await fetch("/api/admin/settings", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ features: { waitlist: !waitlistEnabled } }),
    });
    if (res.ok) { setWaitlistEnabled(!waitlistEnabled); showToast(waitlistEnabled ? "Waitlist disabled" : "Waitlist enabled"); }
  };

  const action = async (id: string, act: "invite" | "delete") => {
    const res = await fetch("/api/admin/waitlist", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: act }),
    });
    if (res.ok) { showToast(act === "invite" ? "Invited!" : "Removed"); load(); }
  };

  const fmt = (ts: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(new Date(ts));

  return (
    <div className="space-y-6">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Waitlist</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>{total} signups waiting. Invite them individually or broadcast.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Waitlist Mode</span>
            <button onClick={toggleWaitlist} style={{ color: waitlistEnabled ? "var(--admin-accent)" : "var(--admin-text-muted)" }}>
              {waitlistEnabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
            </button>
          </div>
          <button onClick={load} className="p-2 rounded-lg" style={{ border: "1px solid var(--admin-border)" }}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} style={{ color: "var(--admin-text-muted)" }} />
          </button>
        </div>
      </div>

      {/* Waitlist URL */}
      <div className="admin-card p-4 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-xs font-medium" style={{ color: "var(--admin-text-muted)" }}>Waitlist Signup URL</p>
          <p className="text-sm font-mono mt-0.5" style={{ color: "var(--admin-text)" }}>/api/waitlist or POST to /api/admin/waitlist (public)</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${waitlistEnabled ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
          {waitlistEnabled ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Filters */}
      <div className="admin-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "var(--admin-text-muted)" }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by email or name..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }} />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                  {["Name", "Email", "Source", "Signed Up", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--admin-text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-16 text-sm" style={{ color: "var(--admin-text-muted)" }}>No waitlist entries yet. {!waitlistEnabled && "Enable waitlist mode first."}</td></tr>
                ) : list.map((item: any) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: "var(--admin-text)" }}>{item.name || " - "}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: "var(--admin-text-secondary)" }}>{item.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: "var(--admin-bg)", color: "var(--admin-text-muted)" }}>{item.source || "web"}</span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--admin-text-muted)" }}>{fmt(item.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.status === "invited" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {item.status || "waiting"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {item.status !== "invited" && (
                          <button onClick={() => action(item.id, "invite")} className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium" style={{ background: "var(--admin-accent)", color: "white" }}>
                            <UserPlus className="w-3 h-3" />Invite
                          </button>
                        )}
                        <button onClick={() => action(item.id, "delete")} className="p-1.5 rounded-lg" style={{ color: "var(--admin-text-muted)" }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid var(--admin-border)" }}>
                <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Page {page} of {pages} * {total} entries</p>
                <div className="flex gap-1">
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="p-1.5 rounded-lg disabled:opacity-30" style={{ border: "1px solid var(--admin-border)" }}><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page===pages} className="p-1.5 rounded-lg disabled:opacity-30" style={{ border: "1px solid var(--admin-border)" }}><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
