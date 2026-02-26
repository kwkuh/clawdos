"use client";

import { useState, useEffect } from "react";
import { Bot, Users, Send, AlertTriangle, Shield, RefreshCw, Search } from "lucide-react";

interface ClawData {
  id: string;
  name: string | null;
  email: string;
  agentName: string | null;
  personality: string | null;
  useCase: string | null;
  onboarded: boolean;
  plan: string;
  creditBalance: number;
  trialUsed: number;
  trialLimit: number;
  suspended: boolean;
  telegram: { chatId: string | null; username: string | null; linked: boolean };
  conversations: number;
  messages: number;
  createdAt: string;
  duplicateTelegram: boolean;
}

interface Summary {
  totalUsers: number;
  totalOnboarded: number;
  totalWithAgent: number;
  totalTelegramLinked: number;
  duplicateTelegramAccounts: number;
  planBreakdown: Record<string, number>;
}

export default function ClawMonitorPage() {
  const [data, setData] = useState<{ summary: Summary; claws: ClawData[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "telegram" | "no-telegram" | "duplicate" | "no-agent">("all");

  const fetchData = () => {
    setLoading(true);
    fetch("/api/admin/claws")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); const i = setInterval(fetchData, 30000); return () => clearInterval(i); }, []);

  const filtered = data?.claws.filter((c) => {
    if (search) {
      const q = search.toLowerCase();
      if (!c.email.toLowerCase().includes(q) && !(c.name || "").toLowerCase().includes(q) && !(c.agentName || "").toLowerCase().includes(q) && !(c.telegram.username || "").toLowerCase().includes(q)) return false;
    }
    if (filter === "telegram") return c.telegram.linked;
    if (filter === "no-telegram") return !c.telegram.linked;
    if (filter === "duplicate") return c.duplicateTelegram;
    if (filter === "no-agent") return !c.agentName;
    return true;
  }) || [];

  const s = data?.summary;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Claw Monitor</h1>
          <p className="admin-page-subtitle">1 User : 1 Claw enforcement  -  all agents, Telegram links, and duplicates</p>
        </div>
        <button onClick={fetchData} className="admin-btn admin-btn-secondary" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Summary cards */}
      {s && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[
            { label: "Total Users", value: s.totalUsers, icon: Users, color: "var(--admin-accent)" },
            { label: "With Agent", value: s.totalWithAgent, icon: Bot, color: "var(--admin-green)" },
            { label: "Onboarded", value: s.totalOnboarded, icon: Shield, color: "var(--admin-blue, #3b82f6)" },
            { label: "Telegram Linked", value: s.totalTelegramLinked, icon: Send, color: "#29a9eb" },
            { label: "Duplicate TG", value: s.duplicateTelegramAccounts, icon: AlertTriangle, color: s.duplicateTelegramAccounts > 0 ? "#ef4444" : "var(--admin-green)" },
          ].map((card) => (
            <div key={card.label} className="admin-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <card.icon className="w-4 h-4" style={{ color: card.color }} />
                <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{card.label}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: "var(--admin-text)" }}>{card.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Plan breakdown */}
      {s && (
        <div className="admin-card p-4 mb-6">
          <div className="text-[11px] font-medium mb-2" style={{ color: "var(--admin-text-muted)" }}>Plan Breakdown</div>
          <div className="flex gap-4 flex-wrap">
            {Object.entries(s.planBreakdown).map(([plan, count]) => (
              <div key={plan} className="flex items-center gap-2">
                <span className="text-[12px] font-mono px-2 py-0.5 rounded" style={{ background: "var(--admin-bg-secondary)", color: "var(--admin-text)" }}>
                  {plan}
                </span>
                <span className="text-[13px] font-bold" style={{ color: "var(--admin-text)" }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--admin-text-muted)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email, name, agent name, or @username..."
            className="admin-input pl-10 w-full"
          />
        </div>
        <div className="flex gap-1">
          {(["all", "telegram", "no-telegram", "duplicate", "no-agent"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-[11px] px-3 py-1.5 rounded-lg transition-colors ${filter === f ? "font-medium" : ""}`}
              style={{
                background: filter === f ? "var(--admin-accent)" : "var(--admin-bg-secondary)",
                color: filter === f ? "#fff" : "var(--admin-text-muted)",
              }}
            >
              {f === "all" ? "All" : f === "telegram" ? "TG Linked" : f === "no-telegram" ? "No TG" : f === "duplicate" ? "Duplicates" : "No Agent"}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="admin-card overflow-x-auto">
        <table className="admin-table w-full">
          <thead>
            <tr>
              <th>User</th>
              <th>Claw (Agent)</th>
              <th>Telegram</th>
              <th>Plan</th>
              <th>Credits</th>
              <th>Messages</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className={c.duplicateTelegram ? "bg-red-50/50" : ""}>
                <td>
                  <div className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{c.name || " - "}</div>
                  <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{c.email}</div>
                  <div className="text-[10px] font-mono" style={{ color: "var(--admin-text-muted)" }}>{c.id.slice(0, 12)}...</div>
                </td>
                <td>
                  {c.agentName ? (
                    <div>
                      <div className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>
                        <Bot className="w-3.5 h-3.5 inline mr-1" style={{ color: "var(--admin-green)" }} />
                        {c.agentName}
                      </div>
                      {c.personality && <div className="text-[10px] truncate max-w-[160px]" style={{ color: "var(--admin-text-muted)" }}>{c.personality}</div>}
                    </div>
                  ) : (
                    <span className="text-[11px] italic" style={{ color: "var(--admin-text-muted)" }}>No agent</span>
                  )}
                </td>
                <td>
                  {c.telegram.linked ? (
                    <div>
                      <div className="text-[13px] font-medium" style={{ color: "#29a9eb" }}>
                        <Send className="w-3 h-3 inline mr-1" />
                        @{c.telegram.username || " - "}
                      </div>
                      <div className="text-[10px] font-mono" style={{ color: "var(--admin-text-muted)" }}>ID: {c.telegram.chatId}</div>
                      {c.duplicateTelegram && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          <span className="text-[10px] text-red-500 font-medium">DUPLICATE</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>Not linked</span>
                  )}
                </td>
                <td>
                  <span
                    className="text-[11px] font-mono px-2 py-0.5 rounded"
                    style={{
                      background: c.plan === "trial" ? "var(--admin-bg-secondary)" : "rgba(34,197,94,0.1)",
                      color: c.plan === "trial" ? "var(--admin-text-muted)" : "var(--admin-green)",
                    }}
                  >
                    {c.plan}
                  </span>
                </td>
                <td>
                  <div className="text-[13px] font-mono" style={{ color: "var(--admin-text)" }}>${c.creditBalance.toFixed(2)}</div>
                  {c.plan === "trial" && (
                    <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>
                      {c.trialUsed}/{c.trialLimit} trial msgs
                    </div>
                  )}
                </td>
                <td>
                  <div className="text-[13px] font-mono" style={{ color: "var(--admin-text)" }}>{c.messages}</div>
                  <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{c.conversations} convos</div>
                </td>
                <td>
                  <div className="flex flex-col gap-1">
                    {c.suspended && <span className="admin-badge admin-badge-red text-[10px]">Suspended</span>}
                    {c.onboarded ? (
                      <span className="admin-badge admin-badge-green text-[10px]">Active</span>
                    ) : (
                      <span className="admin-badge admin-badge-gray text-[10px]">Not onboarded</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-8">
                  <span className="text-[13px]" style={{ color: "var(--admin-text-muted)" }}>
                    {loading ? "Loading..." : "No claws found"}
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
        Showing {filtered.length} of {data?.claws.length || 0} claws * Auto-refresh every 30s
      </div>
    </div>
  );
}
