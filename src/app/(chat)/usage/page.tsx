"use client";

import { BarChart3, Zap, Gift, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function UsagePage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/usage").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center"><BarChart3 className="w-5 h-5 text-jarvis-text-secondary" /></div>
          <h1 className="text-display-sm text-jarvis-text-primary">Usage & Credits</h1>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="text-micro text-jarvis-text-muted uppercase tracking-wider mb-1">Balance</div>
            <div className="text-display-sm text-jarvis-text-primary font-bold">{stats?.balance === "BYOK" ? "BYOK" : `$${stats?.balance}`}</div>
            <div className="text-micro text-jarvis-text-muted mt-1">{stats?.tier} tier{stats?.daysRemaining ? ` · ~${stats.daysRemaining} days` : ""}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="text-micro text-jarvis-text-muted uppercase tracking-wider mb-1">This Month</div>
            <div className="text-display-sm text-jarvis-text-primary font-bold">{(stats?.monthTokens || 0).toLocaleString()}</div>
            <div className="text-micro text-jarvis-text-muted mt-1">tokens · ~${stats?.monthCost || "0.00"}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="text-micro text-jarvis-text-muted uppercase tracking-wider mb-1">Messages</div>
            <div className="text-display-sm text-jarvis-text-primary font-bold">{stats?.monthMessages || 0}</div>
            <div className="text-micro text-jarvis-text-muted mt-1">{stats?.totalConversations || 0} conversations total</div>
          </div>
        </div>

        {stats?.tier === "FREE" && (
          <div className="rounded-xl bg-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-black" />
              <span className="text-body-sm text-black font-medium">Upgrade to Pro — $15/mo for 500K tokens, persistent memory, and more</span>
            </div>
            <button className="px-4 py-1.5 bg-black text-white rounded-lg text-body-sm font-medium hover:bg-black/80 transition-all">Upgrade</button>
          </div>
        )}

        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <h3 className="text-body font-semibold text-jarvis-text-primary mb-4">Usage Breakdown</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><span className="text-body-sm text-jarvis-text-secondary">Total Messages (All Time)</span><span className="text-body-sm text-jarvis-text-primary font-medium">{(stats?.totalMessages || 0).toLocaleString()}</span></div>
            <div className="border-t border-white/[0.04]" />
            <div className="flex items-center justify-between"><span className="text-body-sm text-jarvis-text-secondary">Total Conversations</span><span className="text-body-sm text-jarvis-text-primary font-medium">{stats?.totalConversations || 0}</span></div>
            <div className="border-t border-white/[0.04]" />
            <div className="flex items-center justify-between"><span className="text-body-sm text-jarvis-text-secondary">Total Tokens Used</span><span className="text-body-sm text-jarvis-text-primary font-medium">{(stats?.tokensUsed || 0).toLocaleString()}</span></div>
            <div className="border-t border-white/[0.04]" />
            <div className="flex items-center justify-between"><span className="text-body-sm text-jarvis-text-secondary">Token Limit</span><span className="text-body-sm text-jarvis-text-primary font-medium">{stats?.tokensLimit ? stats.tokensLimit.toLocaleString() : "Unlimited (BYOK)"}</span></div>
          </div>
        </div>

        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span className="text-micro text-jarvis-text-muted">Usage updates in real-time. Token counts are estimated based on message length.</span>
        </div>
      </div>
    </div>
  );
}
