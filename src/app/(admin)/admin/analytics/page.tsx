"use client";
import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Users, DollarSign, Loader2 } from "lucide-react";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  const totalTokens = stats?.totalTokens || 0;
  const estCost = (totalTokens / 1000000 * 3).toFixed(2);
  const mrr = (stats?.proUsers || 0) * 15 + (stats?.teamUsers || 0) * 39;
  const convRate = stats?.totalUsers > 0 ? (((stats?.proUsers || 0) + (stats?.teamUsers || 0)) / stats.totalUsers * 100).toFixed(1) : "0";

  return (
    <div className="p-8">
      <div className="mb-8"><h1 className="text-2xl font-bold text-jarvis-text-primary">Analytics</h1><p className="text-jarvis-text-secondary text-sm mt-1">Platform metrics and revenue</p></div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "MRR", value: `$${mrr}`, icon: DollarSign, color: "text-emerald-400", sub: `${(stats?.proUsers || 0) + (stats?.teamUsers || 0)} paying users` },
          { label: "Conversion Rate", value: `${convRate}%`, icon: TrendingUp, color: "text-blue-400", sub: `Free → Pro/Team` },
          { label: "Total Tokens", value: totalTokens.toLocaleString(), icon: BarChart3, color: "text-purple-400", sub: `~$${estCost} cost` },
          { label: "New Users (Today)", value: stats?.todayUsers || 0, icon: Users, color: "text-amber-400", sub: `${stats?.totalUsers} total` },
        ].map(s => (
          <div key={s.label} className="glass-strong p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><span className={s.color}><s.icon className="w-5 h-5" /></span><span className="text-sm text-jarvis-text-secondary">{s.label}</span></div>
            <p className="text-2xl font-bold text-jarvis-text-primary">{s.value}</p><p className="text-xs text-jarvis-text-muted mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="glass-strong p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-jarvis-text-primary mb-4">User Distribution</h2>
          <div className="space-y-3">
            {[
              { tier: "Free", count: (stats?.totalUsers || 0) - (stats?.proUsers || 0) - (stats?.teamUsers || 0), color: "bg-jarvis-accent" },
              { tier: "Pro", count: stats?.proUsers || 0, color: "bg-amber-400" },
              { tier: "Team", count: stats?.teamUsers || 0, color: "bg-purple-400" },
            ].map(t => (
              <div key={t.tier}>
                <div className="flex justify-between text-sm mb-1"><span className="text-jarvis-text-secondary">{t.tier}</span><span className="text-jarvis-text-primary font-medium">{t.count}</span></div>
                <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                  <div className={`h-full ${t.color} rounded-full transition-all`} style={{ width: `${stats?.totalUsers ? (t.count / stats.totalUsers * 100) : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-strong p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-jarvis-text-primary mb-4">Revenue Breakdown</h2>
          <div className="space-y-4">
            <div className="flex justify-between"><span className="text-sm text-jarvis-text-secondary">Pro Subscriptions ({stats?.proUsers || 0})</span><span className="text-sm text-jarvis-text-primary font-medium">${(stats?.proUsers || 0) * 15}/mo</span></div>
            <div className="border-t border-white/[0.06]" />
            <div className="flex justify-between"><span className="text-sm text-jarvis-text-secondary">Team Subscriptions ({stats?.teamUsers || 0})</span><span className="text-sm text-jarvis-text-primary font-medium">${(stats?.teamUsers || 0) * 39}/mo</span></div>
            <div className="border-t border-white/[0.06]" />
            <div className="flex justify-between"><span className="text-sm text-jarvis-text-primary font-semibold">Total MRR</span><span className="text-sm text-jarvis-accent font-bold">${mrr}/mo</span></div>
            <div className="border-t border-white/[0.06]" />
            <div className="flex justify-between"><span className="text-sm text-jarvis-text-secondary">Est. Token Cost</span><span className="text-sm text-red-400 font-medium">-${estCost}/mo</span></div>
            <div className="flex justify-between"><span className="text-sm text-jarvis-text-primary font-semibold">Est. Gross Margin</span><span className="text-sm text-emerald-400 font-bold">${(mrr - parseFloat(estCost)).toFixed(2)}/mo</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
