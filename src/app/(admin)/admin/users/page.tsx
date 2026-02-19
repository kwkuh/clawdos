"use client";
import { useEffect, useState, useCallback } from "react";
import { Search, ChevronLeft, ChevronRight, Trash2, Ban, Edit3, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string|null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (tier !== "ALL") params.set("tier", tier);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []); setTotal(data.total || 0); setPages(data.pages || 1); setLoading(false);
  }, [page, search, tier]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateUser = async (userId: string, updates: any) => {
    const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId, ...updates }) });
    if (res.ok) { showToast("User updated"); fetchUsers(); } else showToast("Failed to update");
  };

  const deleteUser = async (userId: string) => {
    const res = await fetch("/api/admin/users", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId }) });
    if (res.ok) { showToast("User deleted"); setDeleteConfirm(null); fetchUsers(); } else showToast("Failed to delete");
  };

  const tierColor = (t: string) => t === "PRO" ? "text-amber-400 bg-amber-500/10" : t === "TEAM" ? "text-violet-400 bg-violet-500/10" : "text-jarvis-accent bg-jarvis-accent/10";

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm animate-fade-in">{toast}</div>}

      <div className="flex items-center justify-between mb-6"><div><h1 className="text-2xl font-bold text-jarvis-text-primary">Users</h1><p className="text-jarvis-text-secondary text-sm mt-1">{total} total users</p></div></div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-jarvis-text-muted" /><input type="text" placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary placeholder:text-jarvis-text-muted focus:outline-none focus:border-violet-500/30" /></div>
        <div className="flex gap-1 bg-white/[0.04] rounded-xl p-1">{["ALL","FREE","PRO","TEAM"].map(t => (<button key={t} onClick={() => { setTier(t); setPage(1); }} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors", tier === t ? "bg-violet-500/20 text-violet-300" : "text-jarvis-text-secondary hover:text-jarvis-text-primary")}>{t}</button>))}</div>
      </div>

      <div className="glass-strong rounded-2xl overflow-hidden">
        <table className="w-full"><thead><tr className="border-b border-jarvis-border">
          {["User","Tier","Tokens","Chats","Joined","Status","Actions"].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-jarvis-text-muted uppercase">{h}</th>)}
        </tr></thead><tbody>
          {loading ? <tr><td colSpan={7} className="px-4 py-12 text-center text-jarvis-text-muted">Loading...</td></tr> :
          users.length === 0 ? <tr><td colSpan={7} className="px-4 py-12 text-center text-jarvis-text-muted">No users found</td></tr> :
          users.map(u => (
            <tr key={u.id} className={cn("border-b border-jarvis-border/50 hover:bg-white/[0.02]", u.suspended && "opacity-50")}>
              <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-xs font-bold text-jarvis-text-primary">{(u.name||u.email)[0].toUpperCase()}</div><div><p className="text-sm text-jarvis-text-primary">{u.name||"-"}</p><p className="text-xs text-jarvis-text-muted">{u.email}</p></div></div></td>
              <td className="px-4 py-3"><select value={u.tier} onChange={e => updateUser(u.id, { tier: e.target.value })} className="bg-white/[0.04] border border-jarvis-border rounded-lg px-2 py-1 text-xs text-jarvis-text-primary focus:outline-none"><option value="FREE">Free</option><option value="PRO">Pro</option><option value="TEAM">Team</option></select></td>
              <td className="px-4 py-3"><div className="flex items-center gap-1"><span className="text-sm text-jarvis-text-secondary">{(u.tokensUsed||0).toLocaleString()}</span>{u.tokensLimit > 0 && <span className="text-xs text-jarvis-text-muted">/ {u.tokensLimit.toLocaleString()}</span>}<button onClick={() => setEditingUser(u)} className="ml-1 p-0.5 hover:bg-white/[0.06] rounded"><Edit3 className="w-3 h-3 text-jarvis-text-muted" /></button></div></td>
              <td className="px-4 py-3 text-sm text-jarvis-text-secondary">{u._count?.conversations || 0}</td>
              <td className="px-4 py-3 text-xs text-jarvis-text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">{u.suspended ? <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400">Suspended</span> : <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">Active</span>}</td>
              <td className="px-4 py-3">
                <div className="flex gap-1">
                  <button onClick={() => updateUser(u.id, { suspended: !u.suspended })} title={u.suspended?"Unsuspend":"Suspend"} className="p-1.5 hover:bg-white/[0.06] rounded-lg"><Ban className={cn("w-3.5 h-3.5", u.suspended ? "text-emerald-400" : "text-jarvis-text-muted")} /></button>
                  <button onClick={() => setDeleteConfirm(u.id)} title="Delete" className="p-1.5 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody></table>
        {pages > 1 && <div className="flex items-center justify-between px-4 py-3 border-t border-jarvis-border"><span className="text-xs text-jarvis-text-muted">Page {page} of {pages}</span><div className="flex gap-1"><button onClick={() => setPage(Math.max(1,page-1))} disabled={page===1} className="p-1.5 rounded-lg hover:bg-white/[0.06] disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button><button onClick={() => setPage(Math.min(pages,page+1))} disabled={page===pages} className="p-1.5 rounded-lg hover:bg-white/[0.06] disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button></div></div>}
      </div>

      {deleteConfirm && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="glass-strong p-6 rounded-2xl max-w-sm w-full mx-4"><h3 className="text-lg font-bold text-jarvis-text-primary mb-2">Delete User?</h3><p className="text-sm text-jarvis-text-secondary mb-4">This will permanently delete the user and all their data (conversations, messages, API keys). This action cannot be undone.</p><div className="flex gap-2 justify-end"><button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-jarvis-text-secondary hover:bg-white/[0.06] rounded-xl">Cancel</button><button onClick={() => deleteUser(deleteConfirm)} className="px-4 py-2 text-sm bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30">Delete</button></div></div></div>}

      {editingUser && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="glass-strong p-6 rounded-2xl max-w-sm w-full mx-4"><h3 className="text-lg font-bold text-jarvis-text-primary mb-4">Edit {editingUser.name || editingUser.email}</h3>
        <div className="space-y-3">
          <div><label className="text-xs text-jarvis-text-muted">Name</label><input defaultValue={editingUser.name||""} id="edit-name" className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Token Limit (0 = unlimited)</label><input type="number" defaultValue={editingUser.tokensLimit||0} id="edit-tokens" className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Reset Token Usage</label><button onClick={() => { updateUser(editingUser.id, { tokensUsed: 0 }); setEditingUser(null); }} className="ml-2 text-xs text-jarvis-accent hover:underline">Reset to 0</button></div>
        </div>
        <div className="flex gap-2 justify-end mt-4"><button onClick={() => setEditingUser(null)} className="px-4 py-2 text-sm text-jarvis-text-secondary hover:bg-white/[0.06] rounded-xl">Cancel</button><button onClick={() => { const name = (document.getElementById("edit-name") as HTMLInputElement)?.value; const tokens = (document.getElementById("edit-tokens") as HTMLInputElement)?.value; updateUser(editingUser.id, { name, tokensLimit: tokens }); setEditingUser(null); }} className="px-4 py-2 text-sm bg-violet-500/20 text-violet-300 rounded-xl hover:bg-violet-500/30">Save</button></div>
      </div></div>}
    </div>
  );
}
