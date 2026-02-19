"use client";
import { useEffect, useState } from "react";
import { Server, Search, RefreshCw, ChevronDown, ChevronUp, Activity, Pause, Trash2, RotateCcw, Crown, Loader2, Bot, MessageSquare, Zap, Clock, Key, Database, HardDrive, Cpu, DollarSign, BarChart3 } from "lucide-react";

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
  if (b === 0) return "0 B";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  if (b < 1024 * 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + " MB";
  return (b / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}

function StatusBadge({ status }: { status: string }) {
  const c = status === "active" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" :
    status === "idle" ? "bg-amber-500/10 text-amber-400 border-amber-500/15" :
    "bg-red-500/10 text-red-400 border-red-500/15";
  return <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${c}`}>{status}</span>;
}

function TierBadge({ tier }: { tier: string }) {
  const c = tier === "PRO" ? "bg-amber-500/15 text-amber-400 border-amber-500/20" :
    tier === "TEAM" ? "bg-purple-500/15 text-purple-400 border-purple-500/20" :
    "bg-jarvis-accent/10 text-jarvis-accent border-jarvis-accent/15";
  return <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${c}`}>{tier}</span>;
}

function timeAgo(date: string | Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`; return `${Math.floor(s / 86400)}d ago`;
}

function ResourceBar({ label, value, max, color, unit }: { label: string; value: number; max: number; color: string; unit?: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-1">
        <span className="text-jarvis-text-muted">{label}</span>
        <span className="text-jarvis-text-secondary font-mono">{unit || fmtBytes(value)}</span>
      </div>
      <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.max(pct, 1)}%` }} />
      </div>
    </div>
  );
}

export default function AdminInstancesPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTier, setFilterTier] = useState("all");
  const [sortBy, setSortBy] = useState<string>("deployed-desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const refresh = () => { setLoading(true); fetch("/api/admin/instances").then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { refresh(); }, []);

  const execAction = async (action: string, userId: string, extra?: any) => {
    setActionLoading(userId + action);
    try { const res = await fetch("/api/admin/instances", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, userId, data: extra }) }); if (res.ok) { showToast("Done"); refresh(); } else showToast("Failed"); } catch { showToast("Error"); }
    setActionLoading(null);
  };

  const [sField, sDir] = sortBy.split("-");
  const instances = (data?.instances || [])
    .filter((i: any) => {
      if (filterStatus !== "all" && i.status !== filterStatus) return false;
      if (filterTier !== "all" && i.tier !== filterTier) return false;
      if (search) { const q = search.toLowerCase(); return i.owner.name?.toLowerCase().includes(q) || i.owner.email.toLowerCase().includes(q) || i.agent.name.toLowerCase().includes(q); }
      return true;
    })
    .sort((a: any, b: any) => {
      let av: any, bv: any;
      if (sField === "deployed") { av = new Date(a.deployedAt).getTime(); bv = new Date(b.deployedAt).getTime(); }
      else if (sField === "lastActive") { av = new Date(a.lastActive).getTime(); bv = new Date(b.lastActive).getTime(); }
      else if (sField === "messages") { av = a.stats.totalMessages; bv = b.stats.totalMessages; }
      else if (sField === "tokens") { av = a.stats.totalTokens; bv = b.stats.totalTokens; }
      else if (sField === "storage") { av = a.resources.dbStorage; bv = b.resources.dbStorage; }
      else if (sField === "cost") { av = a.resources.allTimeCost; bv = b.resources.allTimeCost; }
      else { av = 0; bv = 0; }
      return sDir === "desc" ? bv - av : av - bv;
    });

  const summary = data?.summary;
  const gr = summary?.globalResources;

  // Find max values for relative bars
  const maxDbStorage = Math.max(...(instances.map((i: any) => i.resources.dbStorage) || [1]), 1);
  const maxTokens = Math.max(...(instances.map((i: any) => i.stats.totalTokens) || [1]), 1);
  const maxMessages = Math.max(...(instances.map((i: any) => i.stats.totalMessages) || [1]), 1);

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm animate-fade-in">{toast}</div>}

      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-jarvis-text-primary">Instances</h1><p className="text-jarvis-text-secondary text-sm mt-1">Deployed agents — resources, usage, and ownership</p></div>
        <button onClick={refresh} className="flex items-center gap-2 px-4 py-2 glass glass-hover rounded-xl text-sm text-jarvis-text-primary"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
      </div>

      {/* Global Resource Overview */}
      {gr && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="glass-strong p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><Server className="w-4 h-4 text-blue-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">Instances</span></div>
            <p className="text-xl font-bold text-jarvis-text-primary">{summary.total}</p>
            <div className="flex gap-2 mt-1"><span className="text-[10px] text-emerald-400">{summary.active} active</span><span className="text-[10px] text-amber-400">{summary.idle} idle</span></div>
          </div>
          <div className="glass-strong p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><Database className="w-4 h-4 text-purple-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">DB Storage</span></div>
            <p className="text-xl font-bold text-jarvis-text-primary">{fmtBytes(gr.totalDbSize)}</p>
            <p className="text-[10px] text-jarvis-text-muted mt-1">{fmtBytes(gr.totalContentBytes)} content</p>
          </div>
          <div className="glass-strong p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><HardDrive className="w-4 h-4 text-emerald-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">Agent Disk</span></div>
            <p className="text-xl font-bold text-jarvis-text-primary">{fmtBytes(gr.openclawDisk)}</p>
            <p className="text-[10px] text-jarvis-text-muted mt-1">OpenClaw workspace</p>
          </div>
          <div className="glass-strong p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><Cpu className="w-4 h-4 text-blue-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">App Container</span></div>
            <p className="text-xl font-bold text-jarvis-text-primary">{gr.containers?.["jarvis-app"]?.mem?.split("/")[0]?.trim() || "—"}</p>
            <p className="text-[10px] text-jarvis-text-muted mt-1">CPU: {gr.containers?.["jarvis-app"]?.cpu || "—"}</p>
          </div>
          <div className="glass-strong p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2"><DollarSign className="w-4 h-4 text-amber-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">API Cost</span></div>
            <p className="text-xl font-bold text-jarvis-text-primary">${gr.totalMonthCost}</p>
            <p className="text-[10px] text-jarvis-text-muted mt-1">${gr.totalAllTimeCost} all time</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-jarvis-text-muted" /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search owner, email, agent name..." className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none focus:border-jarvis-accent/30" /></div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2.5 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none"><option value="all">All Status</option><option value="active">Active</option><option value="idle">Idle</option><option value="suspended">Suspended</option></select>
        <select value={filterTier} onChange={e => setFilterTier(e.target.value)} className="px-3 py-2.5 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none"><option value="all">All Tiers</option><option value="FREE">Free</option><option value="PRO">Pro</option><option value="TEAM">Team</option></select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="px-3 py-2.5 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none">
          <option value="deployed-desc">Newest</option><option value="deployed-asc">Oldest</option><option value="lastActive-desc">Recent</option>
          <option value="storage-desc">Most Storage</option><option value="tokens-desc">Most Tokens</option><option value="cost-desc">Highest Cost</option><option value="messages-desc">Most Messages</option>
        </select>
      </div>

      {/* Instance list */}
      <div className="space-y-3">
        {loading ? <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>
        : instances.length === 0 ? <div className="text-center py-20"><Server className="w-12 h-12 text-white/[0.06] mx-auto mb-4" /><p className="text-sm text-jarvis-text-muted">No instances found</p></div>
        : instances.map((inst: any) => (
          <div key={inst.id} className="glass-strong rounded-2xl overflow-hidden transition-all">
            {/* Row header */}
            <button onClick={() => setExpandedId(expandedId === inst.id ? null : inst.id)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-all text-left">
              <div className="w-10 h-10 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/20 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-jarvis-accent">{inst.agent.name[0].toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><span className="text-sm font-semibold text-jarvis-text-primary">{inst.agent.name}</span><StatusBadge status={inst.status} /><TierBadge tier={inst.tier} /></div>
                <div className="text-xs text-jarvis-text-muted mt-0.5 truncate">{inst.owner.name || "—"} · <span className="font-mono">{inst.owner.email}</span></div>
              </div>
              {/* Resource preview */}
              <div className="hidden lg:flex items-center gap-5 text-xs text-jarvis-text-muted">
                <div className="text-center w-16"><p className="text-sm font-semibold text-jarvis-text-primary">{fmtBytes(inst.resources.dbStorage)}</p><p>storage</p></div>
                <div className="text-center w-16"><p className="text-sm font-semibold text-jarvis-text-primary">{(inst.stats.totalTokens || 0).toLocaleString()}</p><p>tokens</p></div>
                <div className="text-center w-14"><p className="text-sm font-semibold text-jarvis-text-primary">{inst.stats.totalMessages}</p><p>msgs</p></div>
                <div className="text-center w-16"><p className="text-sm font-semibold text-jarvis-text-primary">${inst.resources.allTimeCost}</p><p>cost</p></div>
                <div className="text-center w-14"><p className="text-xs text-jarvis-text-secondary">{timeAgo(inst.lastActive)}</p><p>seen</p></div>
              </div>
              {expandedId === inst.id ? <ChevronUp className="w-4 h-4 text-jarvis-text-muted" /> : <ChevronDown className="w-4 h-4 text-jarvis-text-muted" />}
            </button>

            {/* Expanded */}
            {expandedId === inst.id && (
              <div className="px-5 pb-5 border-t border-white/[0.04] pt-4 space-y-4">
                {/* Resource bars */}
                <div className="glass p-4 rounded-xl">
                  <h3 className="text-xs font-semibold text-jarvis-text-primary uppercase tracking-wider mb-3 flex items-center gap-2"><BarChart3 className="w-3.5 h-3.5 text-jarvis-accent" /> Resource Usage</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <ResourceBar label="DB Storage" value={inst.resources.dbStorage} max={maxDbStorage} color="bg-purple-400" />
                      <ResourceBar label="Content Data" value={inst.resources.contentBytes} max={inst.resources.dbStorage || 1} color="bg-purple-300" />
                    </div>
                    <div className="space-y-2">
                      <ResourceBar label="Tokens Used" value={inst.stats.totalTokens} max={maxTokens} color="bg-blue-400" unit={`${(inst.stats.totalTokens || 0).toLocaleString()} tok`} />
                      <ResourceBar label="Messages" value={inst.stats.totalMessages} max={maxMessages} color="bg-blue-300" unit={`${inst.stats.totalMessages} msgs`} />
                    </div>
                    <div className="space-y-2">
                      <ResourceBar label="Month Tokens" value={inst.resources.monthCost} max={Math.max(inst.resources.allTimeCost, 0.01)} color="bg-amber-400" unit={`$${inst.resources.monthCost}`} />
                      <ResourceBar label="All-Time Cost" value={inst.resources.allTimeCost} max={Math.max(...(instances.map((x: any) => x.resources.allTimeCost) || [1]), 0.01)} color="bg-amber-300" unit={`$${inst.resources.allTimeCost}`} />
                    </div>
                    <div className="space-y-2">
                      <div><div className="flex justify-between text-[10px] mb-1"><span className="text-jarvis-text-muted">Avg Msg Size</span><span className="text-jarvis-text-secondary font-mono">{fmtBytes(inst.resources.avgMessageSize)}</span></div></div>
                      <div><div className="flex justify-between text-[10px] mb-1"><span className="text-jarvis-text-muted">Max Msg Size</span><span className="text-jarvis-text-secondary font-mono">{fmtBytes(inst.resources.maxMessageSize)}</span></div></div>
                      <div><div className="flex justify-between text-[10px] mb-1"><span className="text-jarvis-text-muted">Token/Message</span><span className="text-jarvis-text-secondary font-mono">{inst.resources.tokenVelocity} tok/msg</span></div></div>
                      <div><div className="flex justify-between text-[10px] mb-1"><span className="text-jarvis-text-muted">Est. Memory</span><span className="text-jarvis-text-secondary font-mono">{fmtBytes(inst.resources.estimatedMemory)}</span></div></div>
                    </div>
                  </div>
                </div>

                {/* Detail cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-[10px] text-jarvis-text-muted uppercase tracking-wider mb-1">Agent Config</div>
                    <p className="text-xs text-jarvis-text-primary"><strong>Name:</strong> {inst.agent.name}</p>
                    <p className="text-xs text-jarvis-text-secondary">{personalityLabels[inst.agent.personality] || inst.agent.personality}</p>
                    <p className="text-xs text-jarvis-text-secondary">{useCaseLabels[inst.agent.useCase] || inst.agent.useCase}</p>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-[10px] text-jarvis-text-muted uppercase tracking-wider mb-1">This Month</div>
                    <p className="text-xs text-jarvis-text-primary"><strong>{inst.stats.monthMessages}</strong> messages</p>
                    <p className="text-xs text-jarvis-text-secondary"><strong>{(inst.stats.monthTokens || 0).toLocaleString()}</strong> tokens</p>
                    <p className="text-xs text-jarvis-text-secondary">~${inst.resources.monthCost} est. cost</p>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-[10px] text-jarvis-text-muted uppercase tracking-wider mb-1">Resources</div>
                    <p className="text-xs text-jarvis-text-primary"><Key className="w-3 h-3 inline mr-1" />{inst.stats.apiKeysCount} API key{inst.stats.apiKeysCount !== 1 ? "s" : ""}</p>
                    <p className="text-xs text-jarvis-text-secondary">Limit: {inst.stats.tokensLimit > 0 ? inst.stats.tokensLimit.toLocaleString() + " tok" : "Unlimited"}</p>
                    <p className="text-xs text-jarvis-text-secondary">{inst.stats.totalConversations} conversations</p>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-[10px] text-jarvis-text-muted uppercase tracking-wider mb-1">Timeline</div>
                    <p className="text-xs text-jarvis-text-secondary">Deployed: {new Date(inst.deployedAt).toLocaleDateString()}</p>
                    <p className="text-xs text-jarvis-text-secondary">Last active: {timeAgo(inst.lastActive)}</p>
                    {inst.lastConversation && <p className="text-xs text-jarvis-text-muted mt-1 truncate" title={inst.lastConversation.title}>{inst.lastConversation.title}</p>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  {inst.status !== "suspended" ? (
                    <button onClick={() => execAction("suspend", inst.id)} disabled={actionLoading === inst.id + "suspend"} className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-medium hover:bg-amber-500/20 flex items-center gap-1 border border-amber-500/15"><Pause className="w-3 h-3" /> Suspend</button>
                  ) : (
                    <button onClick={() => execAction("unsuspend", inst.id)} disabled={actionLoading === inst.id + "unsuspend"} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 flex items-center gap-1 border border-emerald-500/15"><Activity className="w-3 h-3" /> Unsuspend</button>
                  )}
                  <button onClick={() => execAction("resetUsage", inst.id)} className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-jarvis-text-secondary text-xs font-medium hover:bg-white/[0.1] flex items-center gap-1 border border-white/[0.06]"><RotateCcw className="w-3 h-3" /> Reset Usage</button>
                  <select onChange={e => { if (e.target.value) execAction("changeTier", inst.id, { tier: e.target.value }); e.target.value = ""; }} className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-jarvis-text-secondary text-xs border border-white/[0.06] focus:outline-none"><option value="">Change Tier...</option><option value="FREE">Free</option><option value="PRO">Pro</option><option value="TEAM">Team</option></select>
                  <button onClick={() => { if (confirm("Delete this instance and all user data?")) execAction("delete", inst.id); }} className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20 flex items-center gap-1 border border-red-500/15 ml-auto"><Trash2 className="w-3 h-3" /> Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
