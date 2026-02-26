"use client";
import { useEffect, useState } from "react";
import { Server, Search, RefreshCw, ChevronDown, ChevronUp, Pause, Play, RotateCcw, Loader2, Bot, MessageSquare, Clock, DollarSign, Database, Send } from "lucide-react";

const personalityLabels: Record<string, string> = {
  friendly: "Friendly & Warm", professional: "Professional", creative: "Creative & Playful",
  technical: "Technical Expert", mentor: "Mentor & Coach", assistant: "Executive Assistant",
};
const useCaseLabels: Record<string, string> = {
  coding: "Coding & Dev", writing: "Writing & Content", research: "Research & Analysis",
  business: "Business & Strategy", creative: "Creative Projects", learning: "Learning & Education",
  productivity: "Productivity", general: "General Assistant",
};

function fmtBytes(b: number) {
  if (b === 0) return "0 B"; if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
  if (b < 1073741824) return (b / 1048576).toFixed(1) + " MB";
  return (b / 1073741824).toFixed(2) + " GB";
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: "admin-badge admin-badge-green",
    idle: "admin-badge admin-badge-gray",
    suspended: "admin-badge admin-badge-red",
  };
  return <span className={styles[status] || "admin-badge admin-badge-gray"}>{status}</span>;
}

function PlanBadge({ plan }: { plan: string }) {
  const styles: Record<string, string> = {
    trial: "admin-badge admin-badge-gray",
    claw: "admin-badge admin-badge-green",
    claw_pro: "admin-badge admin-badge-blue",
    claw_team: "admin-badge admin-badge-amber",
  };
  return <span className={styles[plan] || "admin-badge admin-badge-gray"}>{plan}</span>;
}

function timeAgo(date: string | Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`; return `${Math.floor(s / 86400)}d ago`;
}

export default function AdminInstancesPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPlan, setFilterPlan] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const refresh = () => {
    setLoading(true);
    fetch("/api/admin/instances").then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { refresh(); const i = setInterval(refresh, 20000); return () => clearInterval(i); }, []);

  const doAction = async (userId: string, action: string) => {
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/instances", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, userId }) });
      const d = await res.json();
      if (d.success) { showToast(action === "suspend" ? "Suspended" : action === "unsuspend" ? "Unsuspended" : "Reset"); refresh(); }
      else showToast("Error: " + (d.error || "Failed"));
    } catch (_e) { showToast("Failed"); }
    setActionLoading(null);
  };

  const instances = (data?.instances || []).filter((i: any) => {
    if (search && !(i.name || "").toLowerCase().includes(search.toLowerCase()) &&
        !i.email.toLowerCase().includes(search.toLowerCase()) &&
        !(i.agentName || "").toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus !== "all" && i.status !== filterStatus) return false;
    if (filterPlan !== "all" && i.plan !== filterPlan) return false;
    return true;
  });

  const stats = data?.stats || {};

  return (
    <div>
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-[13px] font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Agent Instances</h1>
          <p className="admin-page-subtitle">{stats.total || 0} users  -  {stats.active || 0} active, {stats.paying || 0} paying</p>
        </div>
        <button onClick={refresh} className="admin-btn admin-btn-secondary" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total", value: stats.total || 0, color: "var(--admin-accent)" },
          { label: "Active", value: stats.active || 0, color: "var(--admin-green)" },
          { label: "Paying", value: stats.paying || 0, color: "#f59e0b" },
          { label: "DB Storage", value: fmtBytes(stats.totalDbBytes || 0), color: "#6366f1" },
        ].map(s => (
          <div key={s.label} className="admin-card p-3 text-center">
            <div className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>{s.value}</div>
            <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--admin-text-muted)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, agent..." className="admin-input pl-10 w-full" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="admin-input text-[12px]">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="idle">Idle</option>
          <option value="suspended">Suspended</option>
        </select>
        <select value={filterPlan} onChange={e => setFilterPlan(e.target.value)} className="admin-input text-[12px]">
          <option value="all">All Plans</option>
          <option value="trial">Trial</option>
          <option value="claw">Claw</option>
          <option value="claw_pro">Claw Pro</option>
          <option value="claw_team">Claw Team</option>
        </select>
      </div>

      {/* Instance list */}
      <div className="space-y-2">
        {loading && !data ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>
        ) : instances.length === 0 ? (
          <div className="text-center py-8 text-[13px]" style={{ color: "var(--admin-text-muted)" }}>No instances found</div>
        ) : instances.map((inst: any) => (
          <div key={inst.id} className="admin-card rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={() => setExpandedId(expandedId === inst.id ? null : inst.id)}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: "var(--admin-bg-secondary)", color: "var(--admin-text)" }}>
                  {(inst.agentName || inst.name || inst.email)[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{inst.agentName || inst.name || " - "}</span>
                    <StatusBadge status={inst.status} />
                    <PlanBadge plan={inst.plan} />
                  </div>
                  <div className="text-[11px] flex items-center gap-3" style={{ color: "var(--admin-text-muted)" }}>
                    <span>{inst.email}</span>
                    <span>{inst.totalMessages} msgs</span>
                    <span>${inst.creditBalance.toFixed(2)} credits</span>
                    {inst.telegramLinked && <span className="flex items-center gap-0.5"><Send className="w-3 h-3" style={{ color: "#29a9eb" }} />@{inst.telegramUsername || "linked"}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{timeAgo(inst.lastActive)}</span>
                {expandedId === inst.id ? <ChevronUp className="w-4 h-4" style={{ color: "var(--admin-text-muted)" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "var(--admin-text-muted)" }} />}
              </div>
            </div>

            {expandedId === inst.id && (
              <div className="px-4 pb-4 border-t" style={{ borderColor: "var(--admin-border)" }}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-[12px]">
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Agent</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.agentName || " - "}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Personality</span><br /><span style={{ color: "var(--admin-text)" }}>{personalityLabels[inst.agentPersonality] || inst.agentPersonality || " - "}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Use Case</span><br /><span style={{ color: "var(--admin-text)" }}>{useCaseLabels[inst.agentUseCase] || inst.agentUseCase || " - "}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Onboarded</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.onboarded ? "Yes" : "No"}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Total Credits Added</span><br /><span className="font-mono" style={{ color: "var(--admin-text)" }}>${inst.totalCreditsAdded.toFixed(2)}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Monthly Messages</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.monthlyMessages}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Conversations</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.totalConversations}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>DB Storage</span><br /><span style={{ color: "var(--admin-text)" }}>{fmtBytes(inst.dbStorageBytes)}</span></div>
                  {inst.plan === "trial" && (
                    <div><span style={{ color: "var(--admin-text-muted)" }}>Trial Usage</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.trialMessagesUsed}/{inst.trialMessagesLimit}</span></div>
                  )}
                  <div><span style={{ color: "var(--admin-text-muted)" }}>API Keys</span><br /><span style={{ color: "var(--admin-text)" }}>{inst.totalApiKeys}</span></div>
                  <div><span style={{ color: "var(--admin-text-muted)" }}>Deployed</span><br /><span style={{ color: "var(--admin-text)" }}>{new Date(inst.deployedAt).toLocaleDateString()}</span></div>
                </div>
                <div className="flex gap-2 mt-3">
                  {inst.suspended ? (
                    <button onClick={() => doAction(inst.id, "unsuspend")} disabled={actionLoading === inst.id} className="admin-btn admin-btn-secondary text-[12px]">
                      <Play className="w-3.5 h-3.5" /> Unsuspend
                    </button>
                  ) : (
                    <button onClick={() => doAction(inst.id, "suspend")} disabled={actionLoading === inst.id} className="admin-btn admin-btn-secondary text-[12px]">
                      <Pause className="w-3.5 h-3.5" /> Suspend
                    </button>
                  )}
                  {inst.plan === "trial" && (
                    <button onClick={() => doAction(inst.id, "reset")} disabled={actionLoading === inst.id} className="admin-btn admin-btn-secondary text-[12px]">
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Trial
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
