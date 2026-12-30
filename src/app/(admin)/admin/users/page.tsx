"use client";
import { useState, useEffect, useCallback } from "react";
import {
  Users, Search, RefreshCw, Bot, Send, Shield, Crown,
  MoreHorizontal, Trash2, Pause, Play, CreditCard, Edit3,
  UserPlus, X, Check, ChevronDown, DollarSign, RotateCcw,
  Unlink, AlertTriangle, Copy, Eye
} from "lucide-react";

type User = {
  id: string; name: string | null; email: string; image: string | null;
  plan: string; creditBalance: any; totalCreditsAdded: any;
  trialMessagesUsed: number; trialMessagesLimit: number;
  agentName: string | null; agentPersonality: string | null; agentUseCase: string | null;
  onboarded: boolean; suspended: boolean;
  telegramChatId: string | null; telegramUsername: string | null; telegramLinkedAt: string | null;
  stripeCustomerId: string | null; planExpiresAt: string | null;
  createdAt: string; updatedAt: string;
  _count: { conversations: number; messages: number };
};

type Modal = null | { type: "view" | "edit" | "credits" | "agent" | "delete" | "add_user"; user?: User };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tgFilter, setTgFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<Modal>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const fetchUsers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (search) params.set("search", search);
    if (planFilter !== "all") params.set("plan", planFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (tgFilter !== "all") params.set("telegram", tgFilter);
    fetch(`/api/admin/users?${params}`).then(r => r.json()).then(d => {
      setUsers(d.users || []); setTotal(d.total || 0); setLoading(false);
    }).catch(() => setLoading(false));
  }, [page, search, planFilter, statusFilter, tgFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { const i = setInterval(fetchUsers, 15000); return () => clearInterval(i); }, [fetchUsers]);

  const doAction = async (userId: string, action: string, extra: any = {}) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action, ...extra }),
    });
    const d = await res.json();
    if (d.success) { showToast(d.message || "Done"); fetchUsers(); }
    else showToast("Error: " + (d.error || "Failed"));
    return d;
  };

  const doDelete = async (userId: string) => {
    const res = await fetch("/api/admin/users", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const d = await res.json();
    if (d.success) { showToast("User deleted"); setModal(null); fetchUsers(); }
    else showToast("Error: " + (d.error || "Failed"));
  };

  const planBadge = (plan: string) => {
    const styles: Record<string, string> = {
      trial: "admin-badge admin-badge-gray", claw: "admin-badge admin-badge-green",
      claw_pro: "admin-badge admin-badge-blue", claw_team: "admin-badge admin-badge-amber",
    };
    return <span className={styles[plan] || "admin-badge admin-badge-gray"}>{plan}</span>;
  };

  const stats = {
    total: total,
    active: users.filter(u => !u.suspended).length,
    suspended: users.filter(u => u.suspended).length,
    trial: users.filter(u => u.plan === "trial").length,
    paying: users.filter(u => u.plan !== "trial").length,
    tgLinked: users.filter(u => u.telegramChatId).length,
  };

  return (
    <div className="admin-page">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-[13px] font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">User Management</h1>
          <p className="admin-page-subtitle">{total} total users  -  full CRUD, suspend, credits, agents, Telegram</p>
        </div>
        <button onClick={fetchUsers} className="admin-btn admin-btn-secondary" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: "Total", value: stats.total, icon: Users, color: "var(--admin-accent)" },
          { label: "Active", value: stats.active, icon: Play, color: "var(--admin-green)" },
          { label: "Suspended", value: stats.suspended, icon: Pause, color: "#ef4444" },
          { label: "Trial", value: stats.trial, icon: Shield, color: "var(--admin-text-muted)" },
          { label: "Paying", value: stats.paying, icon: Crown, color: "#f59e0b" },
          { label: "TG Linked", value: stats.tgLinked, icon: Send, color: "#29a9eb" },
        ].map(s => (
          <div key={s.label} className="admin-card p-3 text-center">
            <s.icon className="w-4 h-4 mx-auto mb-1" style={{ color: s.color }} />
            <div className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>{s.value}</div>
            <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--admin-text-muted)" }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search email, name, agent, @username..." className="admin-input pl-10 w-full" />
        </div>
        <select value={planFilter} onChange={e => { setPlanFilter(e.target.value); setPage(1); }} className="admin-input text-[12px]">
          <option value="all">All Plans</option>
          <option value="trial">Trial</option>
          <option value="claw">Claw</option>
          <option value="claw_pro">Claw Pro</option>
          <option value="claw_team">Claw Team</option>
        </select>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="admin-input text-[12px]">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="onboarded">Onboarded</option>
          <option value="not_onboarded">Not Onboarded</option>
        </select>
        <select value={tgFilter} onChange={e => { setTgFilter(e.target.value); setPage(1); }} className="admin-input text-[12px]">
          <option value="all">All Telegram</option>
          <option value="linked">TG Linked</option>
          <option value="not_linked">No TG</option>
        </select>
      </div>

      {/* Table */}
      <div className="admin-card overflow-x-auto">
        <table className="admin-table w-full">
          <thead>
            <tr>
              <th>User</th>
              <th>Agent</th>
              <th>Plan / Credits</th>
              <th>Telegram</th>
              <th>Usage</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className={u.suspended ? "opacity-60" : ""}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: "var(--admin-bg-secondary)", color: "var(--admin-text)" }}>
                      {(u.name || u.email)[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium" style={{ color: "var(--admin-text)" }}>{u.name || " - "}</div>
                      <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  {u.agentName ? (
                    <div className="flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5" style={{ color: "var(--admin-green)" }} />
                      <span className="text-[12px] font-medium" style={{ color: "var(--admin-text)" }}>{u.agentName}</span>
                    </div>
                  ) : (
                    <span className="text-[11px] italic" style={{ color: "var(--admin-text-muted)" }}>No agent</span>
                  )}
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    {planBadge(u.plan)}
                    <span className="text-[12px] font-mono" style={{ color: "var(--admin-text)" }}>${Number(u.creditBalance).toFixed(2)}</span>
                  </div>
                  {u.plan === "trial" && (
                    <div className="text-[10px] mt-0.5" style={{ color: "var(--admin-text-muted)" }}>
                      {u.trialMessagesUsed}/{u.trialMessagesLimit} msgs
                    </div>
                  )}
                </td>
                <td>
                  {u.telegramChatId ? (
                    <div className="text-[12px]" style={{ color: "#29a9eb" }}>@{u.telegramUsername || "linked"}</div>
                  ) : (
                    <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}> - </span>
                  )}
                </td>
                <td>
                  <div className="text-[12px]" style={{ color: "var(--admin-text)" }}>{u._count.messages} msgs</div>
                  <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{u._count.conversations} convos</div>
                </td>
                <td>
                  {u.suspended ? (
                    <span className="admin-badge admin-badge-red">Suspended</span>
                  ) : u.onboarded ? (
                    <span className="admin-badge admin-badge-green">Active</span>
                  ) : (
                    <span className="admin-badge admin-badge-gray">Pending</span>
                  )}
                </td>
                <td className="text-right relative">
                  <button onClick={() => setActionMenu(actionMenu === u.id ? null : u.id)} className="p-1.5 rounded-lg hover:bg-black/5 transition-colors">
                    <MoreHorizontal className="w-4 h-4" style={{ color: "var(--admin-text-muted)" }} />
                  </button>
                  {actionMenu === u.id && (
                    <div className="absolute right-0 top-full mt-1 z-50 min-w-[200px] rounded-xl shadow-xl border p-1" style={{ background: "var(--admin-bg)", borderColor: "var(--admin-border)" }}>
                      <button onClick={() => { setModal({ type: "view", user: u }); setActionMenu(null); }} className="admin-dropdown-item w-full">
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                      <button onClick={() => { setModal({ type: "edit", user: u }); setActionMenu(null); }} className="admin-dropdown-item w-full">
                        <Edit3 className="w-3.5 h-3.5" /> Edit User
                      </button>
                      <button onClick={() => { setModal({ type: "agent", user: u }); setActionMenu(null); }} className="admin-dropdown-item w-full">
                        <Bot className="w-3.5 h-3.5" /> Edit Agent
                      </button>
                      <button onClick={() => { setModal({ type: "credits", user: u }); setActionMenu(null); }} className="admin-dropdown-item w-full">
                        <DollarSign className="w-3.5 h-3.5" /> Manage Credits
                      </button>
                      <div className="my-1 border-t" style={{ borderColor: "var(--admin-border)" }} />
                      {u.plan === "trial" && (
                        <button onClick={() => { doAction(u.id, "reset_trial"); setActionMenu(null); }} className="admin-dropdown-item w-full">
                          <RotateCcw className="w-3.5 h-3.5" /> Reset Trial
                        </button>
                      )}
                      {u.telegramChatId && (
                        <button onClick={() => { doAction(u.id, "unlink_telegram"); setActionMenu(null); }} className="admin-dropdown-item w-full">
                          <Unlink className="w-3.5 h-3.5" /> Unlink Telegram
                        </button>
                      )}
                      <button onClick={() => { doAction(u.id, u.suspended ? "unsuspend" : "suspend"); setActionMenu(null); }} className="admin-dropdown-item w-full">
                        {u.suspended ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        {u.suspended ? "Unsuspend" : "Suspend"}
                      </button>
                      <div className="my-1 border-t" style={{ borderColor: "var(--admin-border)" }} />
                      <button onClick={() => { setModal({ type: "delete", user: u }); setActionMenu(null); }} className="admin-dropdown-item w-full text-red-500">
                        <Trash2 className="w-3.5 h-3.5" /> Delete User
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-[13px]" style={{ color: "var(--admin-text-muted)" }}>{loading ? "Loading..." : "No users found"}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 50 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-[12px]" style={{ color: "var(--admin-text-muted)" }}>Page {page} of {Math.ceil(total / 50)}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="admin-btn admin-btn-secondary text-[12px]">Prev</button>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 50)} className="admin-btn admin-btn-secondary text-[12px]">Next</button>
          </div>
        </div>
      )}

      {/* Click outside to close action menu */}
      {actionMenu && <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />}

      {/* === MODALS === */}
      {modal && <ModalOverlay onClose={() => setModal(null)}>
        {modal.type === "view" && modal.user && <ViewModal user={modal.user} onClose={() => setModal(null)} />}
        {modal.type === "edit" && modal.user && <EditModal user={modal.user} onClose={() => setModal(null)} onSave={fetchUsers} showToast={showToast} />}
        {modal.type === "agent" && modal.user && <AgentModal user={modal.user} onClose={() => setModal(null)} onSave={fetchUsers} showToast={showToast} doAction={doAction} />}
        {modal.type === "credits" && modal.user && <CreditsModal user={modal.user} onClose={() => setModal(null)} doAction={doAction} />}
        {modal.type === "delete" && modal.user && <DeleteModal user={modal.user} onClose={() => setModal(null)} onDelete={doDelete} />}
      </ModalOverlay>}
    </div>
  );
}

/* ---------- Modal Components ---------- */

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative max-w-lg w-full max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl p-6" style={{ background: "var(--admin-bg)" }} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ViewModal({ user: u, onClose }: { user: User; onClose: () => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>User Details</h2>
        <button onClick={onClose}><X className="w-5 h-5" style={{ color: "var(--admin-text-muted)" }} /></button>
      </div>
      <div className="space-y-3 text-[13px]">
        {([
          ["ID", u.id], ["Name", u.name || " - "], ["Email", u.email],
          ["Plan", u.plan], ["Credits", `$${Number(u.creditBalance).toFixed(2)}`], ["Total Added", `$${Number(u.totalCreditsAdded).toFixed(2)}`],
          ["Trial Used", `${u.trialMessagesUsed}/${u.trialMessagesLimit}`],
          ["Agent", u.agentName || " - "], ["Personality", u.agentPersonality || " - "], ["Use Case", u.agentUseCase || " - "],
          ["Onboarded", u.onboarded ? "Yes" : "No"], ["Suspended", u.suspended ? "Yes" : "No"],
          ["Telegram", u.telegramUsername ? `@${u.telegramUsername} (${u.telegramChatId})` : "Not linked"],
          ["Polar Customer", u.stripeCustomerId || " - "],
          ["Messages", String(u._count.messages)], ["Conversations", String(u._count.conversations)],
          ["Joined", new Date(u.createdAt).toLocaleString()], ["Updated", new Date(u.updatedAt).toLocaleString()],
        ] as [string, string][]).map(([k, v]) => (
          <div key={k} className="flex justify-between border-b pb-2" style={{ borderColor: "var(--admin-border)" }}>
            <span style={{ color: "var(--admin-text-muted)" }}>{k}</span>
            <span className="font-mono text-right max-w-[60%] truncate" style={{ color: "var(--admin-text)" }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EditModal({ user: u, onClose, onSave, showToast }: { user: User; onClose: () => void; onSave: () => void; showToast: (m: string) => void }) {
  const [name, setName] = useState(u.name || "");
  const [email, setEmail] = useState(u.email);
  const [plan, setPlan] = useState(u.plan);
  const [trialLimit, setTrialLimit] = useState(String(u.trialMessagesLimit));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/users", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, name, email, plan, trialMessagesLimit: trialLimit }),
    });
    const d = await res.json();
    setSaving(false);
    if (d.success) { showToast("User updated"); onSave(); onClose(); }
    else showToast("Error: " + (d.error || "Failed"));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>Edit User</h2>
        <button onClick={onClose}><X className="w-5 h-5" style={{ color: "var(--admin-text-muted)" }} /></button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Name</label>
          <input value={name} onChange={e => setName(e.target.value)} className="admin-input w-full mt-1" />
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} className="admin-input w-full mt-1" />
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Plan</label>
          <select value={plan} onChange={e => setPlan(e.target.value)} className="admin-input w-full mt-1">
            <option value="trial">Trial</option>
            <option value="claw">Claw ($19)</option>
            <option value="claw_pro">Claw Pro ($49)</option>
            <option value="claw_team">Claw Team ($99)</option>
          </select>
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Trial Message Limit</label>
          <input type="number" value={trialLimit} onChange={e => setTrialLimit(e.target.value)} className="admin-input w-full mt-1" />
        </div>
        <button onClick={save} disabled={saving} className="admin-btn admin-btn-primary w-full mt-4">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

function AgentModal({ user: u, onClose, onSave, showToast, doAction }: { user: User; onClose: () => void; onSave: () => void; showToast: (m: string) => void; doAction: any }) {
  const [agentName, setAgentName] = useState(u.agentName || "");
  const [personality, setPersonality] = useState(u.agentPersonality || "");
  const [useCase, setUseCase] = useState(u.agentUseCase || "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const d = await doAction(u.id, "update_agent", { agentName, agentPersonality: personality, agentUseCase: useCase });
    setSaving(false);
    if (d.success) { onSave(); onClose(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>Edit Agent  -  {u.name || u.email}</h2>
        <button onClick={onClose}><X className="w-5 h-5" style={{ color: "var(--admin-text-muted)" }} /></button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Agent Name</label>
          <input value={agentName} onChange={e => setAgentName(e.target.value)} placeholder="e.g. ClawdOS" className="admin-input w-full mt-1" />
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Personality</label>
          <textarea value={personality} onChange={e => setPersonality(e.target.value)} placeholder="Describe the agent personality..." rows={3} className="admin-input w-full mt-1" />
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Use Case</label>
          <textarea value={useCase} onChange={e => setUseCase(e.target.value)} placeholder="What is this agent used for..." rows={3} className="admin-input w-full mt-1" />
        </div>
        <button onClick={save} disabled={saving} className="admin-btn admin-btn-primary w-full mt-4">
          {saving ? "Saving..." : "Save Agent"}
        </button>
      </div>
    </div>
  );
}

function CreditsModal({ user: u, onClose, doAction }: { user: User; onClose: () => void; doAction: any }) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [mode, setMode] = useState<"add" | "deduct">("add");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!amount || Number(amount) <= 0) return;
    setBusy(true);
    await doAction(u.id, mode === "add" ? "add_credits" : "deduct_credits", { amount: Number(amount), reason });
    setBusy(false);
    onClose();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>Manage Credits  -  {u.name || u.email}</h2>
        <button onClick={onClose}><X className="w-5 h-5" style={{ color: "var(--admin-text-muted)" }} /></button>
      </div>
      <div className="admin-card p-4 mb-4">
        <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>Current Balance</div>
        <div className="text-2xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>${Number(u.creditBalance).toFixed(2)}</div>
        <div className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>Total added: ${Number(u.totalCreditsAdded).toFixed(2)}</div>
      </div>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setMode("add")} className={`flex-1 py-2 rounded-xl text-[13px] font-medium transition-colors ${mode === "add" ? "" : "opacity-50"}`} style={{ background: mode === "add" ? "var(--admin-green)" : "var(--admin-bg-secondary)", color: mode === "add" ? "#fff" : "var(--admin-text)" }}>
          + Add Credits
        </button>
        <button onClick={() => setMode("deduct")} className={`flex-1 py-2 rounded-xl text-[13px] font-medium transition-colors ${mode === "deduct" ? "" : "opacity-50"}`} style={{ background: mode === "deduct" ? "#ef4444" : "var(--admin-bg-secondary)", color: mode === "deduct" ? "#fff" : "var(--admin-text)" }}>
          - Deduct Credits
        </button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Amount ($)</label>
          <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="10.00" className="admin-input w-full mt-1" />
        </div>
        <div>
          <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Reason (optional)</label>
          <input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Bonus for beta testing" className="admin-input w-full mt-1" />
        </div>
        <button onClick={submit} disabled={busy || !amount} className="admin-btn admin-btn-primary w-full mt-4" style={{ background: mode === "deduct" ? "#ef4444" : undefined }}>
          {busy ? "Processing..." : mode === "add" ? `Add $${amount || "0"} Credits` : `Deduct $${amount || "0"} Credits`}
        </button>
      </div>
    </div>
  );
}

function DeleteModal({ user: u, onClose, onDelete }: { user: User; onClose: () => void; onDelete: (id: string) => void }) {
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-red-50"><AlertTriangle className="w-5 h-5 text-red-500" /></div>
        <div>
          <h2 className="text-lg font-bold text-red-600">Delete User</h2>
          <p className="text-[12px]" style={{ color: "var(--admin-text-muted)" }}>This cannot be undone</p>
        </div>
      </div>
      <div className="admin-card p-4 mb-4 border-red-200" style={{ borderColor: "#fca5a5" }}>
        <div className="text-[13px]" style={{ color: "var(--admin-text)" }}>
          <strong>{u.name || u.email}</strong>  -  {u._count.messages} messages, {u._count.conversations} conversations, ${Number(u.creditBalance).toFixed(2)} credits
        </div>
        <div className="text-[11px] mt-1" style={{ color: "var(--admin-text-muted)" }}>All data will be permanently destroyed: messages, conversations, API keys, sessions, credits.</div>
      </div>
      <div className="mb-4">
        <label className="text-[11px] font-medium" style={{ color: "var(--admin-text-muted)" }}>Type <strong>DELETE</strong> to confirm</label>
        <input value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="DELETE" className="admin-input w-full mt-1" />
      </div>
      <button onClick={() => { setDeleting(true); onDelete(u.id); }} disabled={confirm !== "DELETE" || deleting} className="admin-btn w-full py-2.5 rounded-xl font-medium text-[13px]" style={{ background: confirm === "DELETE" ? "#ef4444" : "var(--admin-bg-secondary)", color: confirm === "DELETE" ? "#fff" : "var(--admin-text-muted)" }}>
        {deleting ? "Deleting..." : "Permanently Delete User"}
      </button>
    </div>
  );
}
