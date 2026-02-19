"use client";
import { useEffect, useState } from "react";
import { Users, Search, Loader2, Crown, Shield, Trash2, Pause, Play, MoreHorizontal } from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const _doFetch = () => {
    fetch("/api/admin/users").then(r => r.json()).then(d => {
      setUsers(Array.isArray(d) ? d : d.users || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };
    _doFetch();
    const _timer = setInterval(_doFetch, 15000);
    return () => clearInterval(_timer);
  }, []);

  const filtered = users.filter(u =>
    (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="admin-page-header">
        <h1>User Management</h1>
        <p>Manage all registered users and their agents</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Users", value: users.length, color: "#0071E3" },
          { label: "Trial", value: users.filter(u => (u.plan || "trial") === "trial").length, color: "#9B9B9B" },
          { label: "Starter", value: users.filter(u => u.plan === "starter").length, color: "#30B850" },
          { label: "Pro / Team", value: users.filter(u => u.plan === "pro" || u.plan === "team").length, color: "#AF52DE" },
        ].map((s, i) => (
          <div key={i} className="admin-stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--admin-text-muted)" }} />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="admin-input pl-10"
        />
      </div>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--admin-accent)" }} />
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Plan</th>
                <th>Messages</th>
                <th>Credits</th>
                <th>Agent</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--admin-accent-bg)", color: "var(--admin-accent)" }}>
                        {(u.name || u.email || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-[13px]">{u.name || "—"}</div>
                        <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`admin-badge ${u.plan === "pro" ? "admin-badge-blue" : u.plan === "team" ? "admin-badge-purple" : u.plan === "starter" ? "admin-badge-green" : "admin-badge-gray"}`}>
                      {(u.plan || "trial").charAt(0).toUpperCase() + (u.plan || "trial").slice(1)}
                    </span>
                  </td>
                  <td className="font-mono text-[12px]">{u.trialMessagesUsed || u._count?.messages || 0}</td>
                  <td className="font-mono text-[12px]">${Number(u.creditBalance || 0).toFixed(2)}</td>
                  <td className="text-[12px]" style={{ color: "var(--admin-text-secondary)" }}>{u.agentName || "Jarvis"}</td>
                  <td className="text-[12px]" style={{ color: "var(--admin-text-muted)" }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td>
                    <span className={`admin-badge ${u.suspended ? "admin-badge-red" : "admin-badge-green"}`}>
                      {u.suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8" style={{ color: "var(--admin-text-muted)" }}>No users found</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}