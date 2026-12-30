"use client";
import { useState, useEffect } from "react";
import { DollarSign, Loader2, ChevronLeft, ChevronRight, TrendingUp, Users, ArrowUp, ArrowDown, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "now"; if (s < 3600) return Math.floor(s / 60) + "m"; if (s < 86400) return Math.floor(s / 3600) + "h"; return Math.floor(s / 86400) + "d";
}

export default function CreditsPage() {
  const [data, setData] = useState<any>({});
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjustForm, setAdjustForm] = useState({ userId: "", amount: "", description: "" });
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [adjusting, setAdjusting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/credits?page=${page}&type=${filter}`);
    setData(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [page, filter]);
  useEffect(() => {
    fetch("/api/admin/users").then(r => r.json()).then(d => setAllUsers(d.users || []));
  }, []);

  const adjustCredits = async () => {
    if (!adjustForm.userId || !adjustForm.amount) return;
    setAdjusting(true);
    await fetch("/api/admin/credits", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adjustForm),
    });
    setAdjusting(false);
    setShowAdjust(false);
    setAdjustForm({ userId: "", amount: "", description: "" });
    fetchData();
  };

  const s = data.summary || {};

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">Credit Ledger</h1>
            <p className="text-body-sm text-[#9B9B9B]">Transaction history and balance management</p>
          </div>
        </div>
        <button onClick={() => setShowAdjust(!showAdjust)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E23D28]/[0.06] text-clawdos-accent text-xs font-medium hover:bg-[#E23D28]/[0.1]">
          <Plus className="w-3.5 h-3.5" /> Adjust Credits
        </button>
      </div>

      {/* Adjust Credits Form */}
      {showAdjust && (
        <div className="bg-clawdos-accent/[0.03] border border-clawdos-accent/10 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1A1A1A]">Credit Adjustment</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] text-[#9B9B9B] uppercase mb-1 block">User</label>
              <select value={adjustForm.userId} onChange={e => setAdjustForm({ ...adjustForm, userId: e.target.value })}
                className="w-full px-3 py-2 bg-black/[0.03] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A]">
                <option value="">Select user...</option>
                {allUsers.map((u: any) => <option key={u.id} value={u.id}>{u.name || u.email} (${Number(u.creditBalance || 0).toFixed(2)})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-[#9B9B9B] uppercase mb-1 block">Amount (+ credit, - debit)</label>
              <input type="number" step="0.01" value={adjustForm.amount} onChange={e => setAdjustForm({ ...adjustForm, amount: e.target.value })}
                placeholder="10.00 or -5.00"
                className="w-full px-3 py-2 bg-black/[0.03] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A] font-mono" />
            </div>
            <div>
              <label className="text-[10px] text-[#9B9B9B] uppercase mb-1 block">Description</label>
              <input value={adjustForm.description} onChange={e => setAdjustForm({ ...adjustForm, description: e.target.value })}
                placeholder="Admin top-up"
                className="w-full px-3 py-2 bg-black/[0.03] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A]" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowAdjust(false)} className="px-3 py-1.5 text-xs text-[#9B9B9B] hover:bg-black/[0.04] rounded-lg">Cancel</button>
            <button onClick={adjustCredits} disabled={adjusting || !adjustForm.userId || !adjustForm.amount}
              className="px-4 py-1.5 text-xs bg-clawdos-accent text-white rounded-lg hover:bg-clawdos-accent/90 disabled:opacity-40">
              {adjusting ? "Processing..." : "Apply"}
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Added", value: "$" + (s.totalAdded || 0).toFixed(2), icon: ArrowUp, color: "text-emerald-600" },
          { label: "Total Spent", value: "$" + (s.totalSpent || 0).toFixed(4), icon: ArrowDown, color: "text-red-600" },
          { label: "Transactions", value: s.totalTransactions || 0, icon: TrendingUp, color: "text-blue-600" },
          { label: "Unique Users", value: s.uniqueUsers || 0, icon: Users, color: "text-purple-600" },
        ].map(c => (
          <div key={c.label} className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-4">
            <c.icon className={cn("w-4 h-4 mb-2", c.color)} />
            <p className="text-lg font-bold text-[#1A1A1A]">{c.value}</p>
            <p className="text-[10px] text-[#9B9B9B]">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-1">
        {["", "usage", "topup", "admin_credit", "admin_debit"].map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium capitalize",
              filter === f ? "bg-[#E23D28]/[0.06] text-clawdos-accent" : "text-[#9B9B9B] hover:bg-black/[0.04]")}>
            {f || "All"}
          </button>
        ))}
      </div>

      {/* Transaction Table */}
      <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-black/[0.08]">
            <th className="px-4 py-3 text-left text-[10px] text-[#9B9B9B] uppercase">User</th>
            <th className="px-4 py-3 text-left text-[10px] text-[#9B9B9B] uppercase">Type</th>
            <th className="px-4 py-3 text-right text-[10px] text-[#9B9B9B] uppercase">Amount</th>
            <th className="px-4 py-3 text-left text-[10px] text-[#9B9B9B] uppercase">Description</th>
            <th className="px-4 py-3 text-right text-[10px] text-[#9B9B9B] uppercase">Time</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin text-[#9B9B9B] mx-auto" /></td></tr>
            ) : (data.transactions || []).length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-xs text-[#9B9B9B]">No transactions yet</td></tr>
            ) : (data.transactions || []).map((t: any) => (
              <tr key={t.id} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                <td className="px-4 py-2.5 text-[11px] text-[#6B6B6B]">{t.user?.name || t.user?.email || "System"}</td>
                <td className="px-4 py-2.5"><span className="text-[10px] px-2 py-0.5 rounded-full bg-black/[0.04] text-[#9B9B9B]">{t.type}</span></td>
                <td className={cn("px-4 py-2.5 text-right text-xs font-mono font-medium", Number(t.amount) >= 0 ? "text-emerald-600" : "text-red-600")}>
                  {Number(t.amount) >= 0 ? "+" : ""}{Number(t.amount).toFixed(6)}
                </td>
                <td className="px-4 py-2.5 text-[10px] text-[#9B9B9B] truncate max-w-xs">{t.description || ""}</td>
                <td className="px-4 py-2.5 text-right text-[10px] text-[#9B9B9B]">{timeAgo(t.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top Balances */}
      {data.topBalances?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-[#6B6B6B] mb-3">Top Balances</h3>
          <div className="flex flex-wrap gap-2">
            {data.topBalances.map((u: any) => (
              <div key={u.id} className="px-3 py-2 bg-white/[0.02] border border-black/[0.08] rounded-lg">
                <span className="text-[11px] text-[#1A1A1A] font-medium">{u.name || u.email}</span>
                <span className="text-[11px] text-emerald-600 ml-2 font-mono">${Number(u.creditBalance).toFixed(2)}</span>
                <span className="text-[10px] text-[#9B9B9B] ml-1">({u.plan})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
