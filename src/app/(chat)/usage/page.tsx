"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Loader2, Zap, CreditCard, ArrowUpRight, Plus, RefreshCw } from "lucide-react";
import Link from "next/link";

interface DailyPoint { date: string; spent: number; messages: number; }
interface Transaction { id: string; type: string; amount: string; balance: string; description: string | null; createdAt: string; }

interface UsageStats {
  plan: string;
  balance: string;
  tokensUsed: number;
  totalMessages: number;
  monthMessages: number;
  totalConversations: number;
  monthCost: string;
  autoTopupEnabled: boolean;
  autoTopupThreshold: number;
  autoTopupAmount: string;
  daily: DailyPoint[];
  transactions: Transaction[];
}

function CreditBar({ balance, plan }: { balance: number; plan: string }) {
  // Show credit level visually  -  low = red, medium = yellow, full = green
  const isPaid = plan !== "trial";
  const level = balance <= 2 ? "low" : balance <= 10 ? "mid" : "ok";
  const colors = { low: "bg-red-500", mid: "bg-amber-500", ok: "bg-emerald-500" };
  const pct = isPaid ? Math.min(100, (balance / 99) * 100) : 0;

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-micro text-clawdos-text-muted uppercase tracking-wider mb-1">Credits</div>
          <div className="text-display-sm text-clawdos-text-primary font-bold">
            {isPaid ? `$${balance.toFixed(2)}` : "-"}
          </div>
          <div className="text-micro text-clawdos-text-muted capitalize mt-0.5">{plan.replace("_", " ")} plan</div>
        </div>
        {isPaid && level === "low" && (
          <span className="text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full">
            Low balance
          </span>
        )}
      </div>
      {isPaid && (
        <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden mt-3">
          <div className={`h-full rounded-full transition-all ${colors[level]}`} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export default function UsagePage() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/usage").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 className="w-6 h-6 text-clawdos-accent animate-spin" />
    </div>
  );

  const totalSpent30 = stats ? stats.daily.reduce((s, d) => s + d.spent, 0) : 0;
  const maxSpend = stats ? Math.max(...stats.daily.map(d => d.spent), 0.001) : 0.001;
  const balance = parseFloat(stats?.balance || "0");
  const plan = stats?.plan || "trial";
  const isPaid = plan !== "trial";

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-clawdos-text-secondary" />
            </div>
            <h1 className="text-display-sm text-clawdos-text-primary">Usage & Credits</h1>
          </div>
          <button onClick={load} className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-clawdos-text-muted hover:text-white transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Top CTA  -  top-up or upgrade */}
        {!isPaid ? (
          <div className="rounded-2xl border border-clawdos-accent/25 bg-clawdos-accent/[0.06] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-body font-semibold text-clawdos-text-primary">Start your plan</p>
              <p className="text-body-sm text-clawdos-text-secondary mt-0.5">Choose Claw, Pro, or Team  -  same features, more credits.</p>
            </div>
            <Link href="/billing" className="btn-primary flex items-center gap-1.5 px-5 py-2.5 shrink-0">
              Get Started <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : balance <= 5 ? (
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-body font-semibold text-clawdos-text-primary">Credits running low</p>
              <p className="text-body-sm text-clawdos-text-secondary mt-0.5">${balance.toFixed(2)} remaining  -  top up to keep your agent running.</p>
            </div>
            <Link href="/billing" className="btn-primary flex items-center gap-1.5 px-5 py-2.5 shrink-0">
              Top Up <Plus className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="flex justify-end">
            <Link href="/billing" className="btn-secondary flex items-center gap-1.5 px-4 py-2 text-sm">
              <CreditCard className="w-3.5 h-3.5" /> Manage Credits
            </Link>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <CreditBar balance={balance} plan={plan} />
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="text-micro text-clawdos-text-muted uppercase tracking-wider mb-1">This month</div>
            <div className="text-display-sm text-clawdos-text-primary font-bold">{(stats?.monthMessages || 0).toLocaleString()}</div>
            <div className="text-micro text-clawdos-text-muted mt-0.5">messages * ${stats?.monthCost || "0.00"} spent</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="text-micro text-clawdos-text-muted uppercase tracking-wider mb-1">All time</div>
            <div className="text-display-sm text-clawdos-text-primary font-bold">{(stats?.totalMessages || 0).toLocaleString()}</div>
            <div className="text-micro text-clawdos-text-muted mt-0.5">{stats?.totalConversations || 0} conversations</div>
          </div>
        </div>

        {/* 30-day spend bar chart */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-body font-semibold text-clawdos-text-primary">Spend  -  last 30 days</h3>
              <p className="text-micro text-clawdos-text-muted mt-0.5">${totalSpent30.toFixed(4)} total</p>
            </div>
            <TrendingUp className="w-4 h-4 text-clawdos-text-muted" />
          </div>
          <div className="flex items-end gap-[3px] h-20">
            {(stats?.daily || []).map((d) => {
              const pct = maxSpend > 0 ? (d.spent / maxSpend) * 100 : 0;
              const isToday = d.date === new Date().toISOString().slice(0, 10);
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center justify-end group relative">
                  <div
                    className={`w-full rounded-sm transition-colors ${isToday ? "bg-clawdos-accent" : "bg-white/10 group-hover:bg-white/20"}`}
                    style={{ height: `${Math.max(2, pct)}%` }}
                  />
                  {d.spent > 0 && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-clawdos-bg border border-white/10 rounded px-1.5 py-0.5 text-[9px] text-white/60 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      ${d.spent.toFixed(4)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-clawdos-text-muted">{stats?.daily?.[0]?.date?.slice(5) || ""}</span>
            <span className="text-[10px] text-clawdos-accent font-medium">Today</span>
          </div>
        </div>

        {/* Auto top-up status */}
        {isPaid && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className={`w-4 h-4 ${stats?.autoTopupEnabled ? "text-emerald-400" : "text-clawdos-text-muted"}`} />
              <div>
                <div className="text-body-sm text-clawdos-text-primary font-medium">Auto top-up</div>
                <div className="text-micro text-clawdos-text-muted">
                  {stats?.autoTopupEnabled
                    ? `Top up $${stats.autoTopupAmount} when below $${stats.autoTopupThreshold}`
                    : "Disabled  -  enable to avoid interruptions"}
                </div>
              </div>
            </div>
            <Link href="/billing" className="text-xs text-clawdos-accent hover:text-clawdos-accent-hover transition-colors font-medium">
              Configure {'→'}
            </Link>
          </div>
        )}

        {/* Transaction history */}
        {(stats?.transactions || []).length > 0 && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <h3 className="text-body font-semibold text-clawdos-text-primary mb-4">Recent transactions</h3>
            <div className="space-y-2">
              {stats!.transactions.slice(0, 10).map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <div>
                    <div className="text-body-sm text-clawdos-text-primary">{t.description || t.type}</div>
                    <div className="text-micro text-clawdos-text-muted">{new Date(t.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-body-sm font-medium ${parseFloat(t.amount) >= 0 ? "text-emerald-400" : "text-clawdos-text-primary"}`}>
                      {parseFloat(t.amount) >= 0 ? "+" : ""}${Math.abs(parseFloat(t.amount)).toFixed(4)}
                    </div>
                    <div className="text-micro text-clawdos-text-muted">bal ${parseFloat(t.balance).toFixed(4)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
