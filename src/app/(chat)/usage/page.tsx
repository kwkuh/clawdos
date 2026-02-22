"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Loader2, Zap, ArrowUpRight, ArrowDownRight, RefreshCw, CreditCard } from "lucide-react";
import Link from "next/link";

interface DailyPoint { date: string; spent: number; messages: number; }
interface Transaction { id: string; type: string; amount: string; balance: string; description: string | null; createdAt: string; }

interface UsageStats {
  plan: string;
  balance: string;
  trialUsed?: number;
  trialLimit?: number;
  tokensUsed: number;
  totalMessages: number;
  monthMessages: number;
  totalConversations: number;
  monthTokens: number;
  monthCost: string;
  autoTopupEnabled: boolean;
  autoTopupThreshold: number;
  autoTopupAmount: string;
  daily: DailyPoint[];
  transactions: Transaction[];
}

export default function UsagePage() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/usage").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" />
    </div>
  );

  const maxSpend = stats ? Math.max(...stats.daily.map(d => d.spent), 0.001) : 0.001;
  const totalSpent30 = stats ? stats.daily.reduce((s, d) => s + d.spent, 0) : 0;

  const planLabel = stats?.plan === "trial" ? "Trial" : stats?.plan?.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase()) || "—";
  const balanceNum = parseFloat(stats?.balance || "0");
  const isTrial = stats?.plan === "trial";

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-7">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-jarvis-text-secondary" />
            </div>
            <h1 className="text-display-sm text-jarvis-text-primary">Usage & Credits</h1>
          </div>
          <Link href="/billing" className="btn-secondary text-sm flex items-center gap-1.5 px-4 py-2">
            <CreditCard className="w-3.5 h-3.5" /> Top up
          </Link>
        </div>

        {/* Trial banner */}
        {isTrial && (
          <div className="rounded-xl bg-jarvis-accent/[0.07] border border-jarvis-accent/20 p-4 flex items-center justify-between">
            <div>
              <p className="text-body-sm text-jarvis-text-primary font-medium">
                {stats!.trialUsed}/{stats!.trialLimit} trial messages used
              </p>
              <div className="mt-1.5 h-1.5 w-48 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-jarvis-accent rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((stats!.trialUsed || 0) / (stats!.trialLimit || 50)) * 100)}%` }} />
              </div>
            </div>
            <Link href="/billing" className="btn-primary text-sm px-4 py-2">Upgrade</Link>
          </div>
        )}

        {/* Key stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Balance", value: isTrial ? "Trial" : `$${balanceNum.toFixed(2)}`, sub: planLabel + " plan" },
            { label: "This month", value: `${(stats?.monthMessages || 0).toLocaleString()}`, sub: `messages · $${stats?.monthCost || "0.00"} spent` },
            { label: "All time", value: `${(stats?.totalMessages || 0).toLocaleString()}`, sub: `${stats?.totalConversations || 0} conversations` },
          ].map(c => (
            <div key={c.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
              <div className="text-micro text-jarvis-text-muted uppercase tracking-wider mb-1">{c.label}</div>
              <div className="text-display-sm text-jarvis-text-primary font-bold">{c.value}</div>
              <div className="text-micro text-jarvis-text-muted mt-1">{c.sub}</div>
            </div>
          ))}
        </div>

        {/* 30-day spend bar chart */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-body font-semibold text-jarvis-text-primary">Spend — last 30 days</h3>
              <p className="text-micro text-jarvis-text-muted mt-0.5">${totalSpent30.toFixed(4)} total</p>
            </div>
            <TrendingUp className="w-4 h-4 text-jarvis-text-muted" />
          </div>
          <div className="flex items-end gap-[3px] h-20">
            {(stats?.daily || []).map((d) => {
              const pct = maxSpend > 0 ? (d.spent / maxSpend) * 100 : 0;
              const isToday = d.date === new Date().toISOString().slice(0, 10);
              return (
                <div key={d.date} className="flex-1 group relative" title={`${d.date}: $${d.spent.toFixed(4)} · ${d.messages} msg`}>
                  <div
                    className={`w-full rounded-t-[2px] transition-all ${isToday ? "bg-jarvis-accent" : "bg-white/20 group-hover:bg-white/35"}`}
                    style={{ height: `${Math.max(pct, d.spent > 0 ? 4 : 1)}%` }}
                  />
                  {/* tooltip */}
                  <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 hidden group-hover:block z-10 pointer-events-none">
                    <div className="bg-black/80 text-white text-[10px] rounded px-1.5 py-0.5 whitespace-nowrap">
                      ${d.spent.toFixed(4)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-jarvis-text-muted">{stats?.daily[0]?.date?.slice(5)}</span>
            <span className="text-[10px] text-jarvis-text-muted">today</span>
          </div>
        </div>

        {/* Auto top-up status (read-only here, configure in billing) */}
        {!isTrial && (
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw className={`w-4 h-4 ${stats?.autoTopupEnabled ? "text-jarvis-accent" : "text-jarvis-text-muted"}`} />
              <div>
                <p className="text-body-sm text-jarvis-text-primary font-medium">Auto top-up</p>
                <p className="text-micro text-jarvis-text-muted">
                  {stats?.autoTopupEnabled
                    ? `Triggers when balance < $${stats.autoTopupThreshold} · refills ${stats.autoTopupAmount} plan`
                    : "Disabled — configure in Billing"}
                </p>
              </div>
            </div>
            <Link href="/billing" className="text-xs text-jarvis-accent hover:opacity-80 transition-opacity">Configure →</Link>
          </div>
        )}

        {/* Transaction log */}
        {(stats?.transactions?.length || 0) > 0 && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.04]">
              <h3 className="text-body font-semibold text-jarvis-text-primary">Recent transactions</h3>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {stats!.transactions.map((t) => {
                const isDebit = Number(t.amount) < 0;
                return (
                  <div key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isDebit ? "bg-red-500/10" : "bg-emerald-500/10"}`}>
                      {isDebit
                        ? <ArrowDownRight className="w-3.5 h-3.5 text-red-400" />
                        : <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-body-sm text-jarvis-text-primary truncate">{t.description || t.type}</p>
                      <p className="text-micro text-jarvis-text-muted">{new Date(t.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-body-sm font-medium tabular-nums ${isDebit ? "text-red-400" : "text-emerald-400"}`}>
                        {isDebit ? "" : "+"}{Number(t.amount).toFixed(4)}
                      </p>
                      <p className="text-micro text-jarvis-text-muted">${Number(t.balance).toFixed(2)} bal</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
