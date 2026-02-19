"use client";
import { useState, useEffect } from "react";
import { DollarSign, Search, Loader2, ChevronLeft, ChevronRight, TrendingUp, Users, ArrowUp, ArrowDown } from "lucide-react";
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

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/credits?page=${page}&type=${filter}`).then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, [page, filter]);

  const s = data.summary || {};

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 flex items-center justify-center">
          <DollarSign className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Credit Ledger</h1>
          <p className="text-body-sm text-jarvis-text-muted">Full transaction history and balance overview</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Added", value: `$${(s.totalAdded || 0).toFixed(2)}`, icon: ArrowUp, color: "text-emerald-400" },
          { label: "Total Spent", value: `$${(s.totalSpent || 0).toFixed(4)}`, icon: ArrowDown, color: "text-red-400" },
          { label: "Transactions", value: s.totalTransactions || 0, icon: TrendingUp, color: "text-blue-400" },
          { label: "Unique Users", value: s.uniqueUsers || 0, icon: Users, color: "text-purple-400" },
        ].map(c => (
          <div key={c.label} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4">
            <c.icon className={cn("w-4 h-4 mb-2", c.color)} />
            <p className="text-lg font-bold text-jarvis-text-primary">{c.value}</p>
            <p className="text-[10px] text-jarvis-text-muted">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-1">
        {["", "usage", "topup", "admin_credit", "admin_debit"].map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium capitalize",
              filter === f ? "bg-jarvis-accent/10 text-jarvis-accent" : "text-jarvis-text-muted hover:bg-white/[0.04]")}>
            {f || "All"}
          </button>
        ))}
      </div>

      {/* Transaction Table */}
      <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-white/[0.06]">
            <th className="px-4 py-3 text-left text-[10px] text-jarvis-text-muted uppercase">User</th>
            <th className="px-4 py-3 text-left text-[10px] text-jarvis-text-muted uppercase">Type</th>
            <th className="px-4 py-3 text-right text-[10px] text-jarvis-text-muted uppercase">Amount</th>
            <th className="px-4 py-3 text-left text-[10px] text-jarvis-text-muted uppercase">Description</th>
            <th className="px-4 py-3 text-right text-[10px] text-jarvis-text-muted uppercase">Time</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin text-jarvis-text-muted mx-auto" /></td></tr>
            ) : (data.transactions || []).map((t: any) => (
              <tr key={t.id} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                <td className="px-4 py-2.5 text-[11px] text-jarvis-text-secondary">{t.user?.name || t.user?.email || "—"}</td>
                <td className="px-4 py-2.5"><span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-jarvis-text-muted">{t.type}</span></td>
                <td className={cn("px-4 py-2.5 text-right text-xs font-mono font-medium", Number(t.amount) >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {Number(t.amount) >= 0 ? "+" : ""}{Number(t.amount).toFixed(6)}
                </td>
                <td className="px-4 py-2.5 text-[10px] text-jarvis-text-muted truncate max-w-xs">{t.description || "—"}</td>
                <td className="px-4 py-2.5 text-right text-[10px] text-jarvis-text-muted">{timeAgo(t.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top Balances */}
      {data.topBalances?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-jarvis-text-secondary mb-3">Top Balances</h3>
          <div className="flex flex-wrap gap-2">
            {data.topBalances.map((u: any) => (
              <div key={u.id} className="px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg">
                <span className="text-[11px] text-jarvis-text-primary font-medium">{u.name || u.email}</span>
                <span className="text-[11px] text-emerald-400 ml-2 font-mono">${Number(u.creditBalance).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
