"use client";
import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Users, DollarSign, Loader2 } from "lucide-react";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-clawdos-accent animate-spin" /></div>;

  const totalTokens = stats?.totalTokens || 0;
  const estCost = (totalTokens / 1000000 * 3).toFixed(2);
  const mrr = (stats?.proUsers || 0) * 15 + (stats?.teamUsers || 0) * 39;
  const convRate = stats?.totalUsers > 0 ? (((stats?.proUsers || 0) + (stats?.teamUsers || 0)) / stats.totalUsers * 100).toFixed(1) : "0";

  return (
    <div className="p-8">
      <div className="mb-8"><h1 className="text-2xl font-bold text-[#1A1A1A]">Analytics</h1><p className="text-[#6B6B6B] text-sm mt-1">Platform metrics and revenue</p></div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "MRR", value: `$${mrr}`, icon: DollarSign, color: "text-emerald-600", sub: `${(stats?.proUsers || 0) + (stats?.teamUsers || 0)} paying users` },
          { label: "Conversion Rate", value: `${convRate}%`, icon: TrendingUp, color: "text-blue-600", sub: `Free -> Pro/Team` },
          { label: "Total Tokens", value: totalTokens.toLocaleString(), icon: BarChart3, color: "text-purple-600", sub: `~$${estCost} cost` },
          { label: "New Users (Today)", value: stats?.todayUsers || 0, icon: Users, color: "text-amber-600", sub: `${stats?.totalUsers} total` },
        ].map(s => (
          <div key={s.label} className="admin-card p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3"><span className={s.color}><s.icon className="w-5 h-5" /></span><span className="text-sm text-[#6B6B6B]">{s.label}</span></div>
            <p className="text-2xl font-bold text-[#1A1A1A]">{s.value}</p><p className="text-xs text-[#9B9B9B] mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="admin-card p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">User Distribution</h2>
          <div className="space-y-3">
            {[
              { tier: "Trial", count: (stats?.totalUsers || 0) - (stats?.clawUsers || 0) - (stats?.proUsers || 0) - (stats?.teamUsers || 0), color: "bg-gray-400" },
              { tier: "Claw", count: stats?.clawUsers || 0, color: "bg-clawdos-accent" },
              { tier: "Claw Pro", count: stats?.proUsers || 0, color: "bg-amber-400" },
              { tier: "Claw Team", count: stats?.teamUsers || 0, color: "bg-purple-400" },
            ].map(t => (
              <div key={t.tier}>
                <div className="flex justify-between text-sm mb-1"><span className="text-[#6B6B6B]">{t.tier}</span><span className="text-[#1A1A1A] font-medium">{t.count}</span></div>
                <div className="h-2 bg-black/[0.05] rounded-full overflow-hidden">
                  <div className={`h-full ${t.color} rounded-full transition-all`} style={{ width: `${stats?.totalUsers ? (t.count / stats.totalUsers * 100) : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="admin-card p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Revenue Breakdown</h2>
          <div className="space-y-4">
            <div className="flex justify-between"><span className="text-sm text-[#6B6B6B]">Pro Subscriptions ({stats?.proUsers || 0})</span><span className="text-sm text-[#1A1A1A] font-medium">${(stats?.proUsers || 0) * 15}/mo</span></div>
            <div className="border-t border-black/[0.08]" />
            <div className="flex justify-between"><span className="text-sm text-[#6B6B6B]">Team Subscriptions ({stats?.teamUsers || 0})</span><span className="text-sm text-[#1A1A1A] font-medium">${(stats?.teamUsers || 0) * 39}/mo</span></div>
            <div className="border-t border-black/[0.08]" />
            <div className="flex justify-between"><span className="text-sm text-[#1A1A1A] font-semibold">Total MRR</span><span className="text-sm text-clawdos-accent font-bold">${mrr}/mo</span></div>
            <div className="border-t border-black/[0.08]" />
            <div className="flex justify-between"><span className="text-sm text-[#6B6B6B]">Est. Token Cost</span><span className="text-sm text-red-600 font-medium">-${estCost}/mo</span></div>
            <div className="flex justify-between"><span className="text-sm text-[#1A1A1A] font-semibold">Est. Gross Margin</span><span className="text-sm text-emerald-600 font-bold">${(mrr - parseFloat(estCost)).toFixed(2)}/mo</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
