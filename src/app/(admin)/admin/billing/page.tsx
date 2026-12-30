"use client";
import { useState, useEffect } from "react";
import { CreditCard, Users, DollarSign, Loader2, Crown, Zap, Building } from "lucide-react";

export default function BillingPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then(r => r.json()),
      fetch("/api/admin/users").then(r => r.json()),
    ]).then(([s, u]) => {
      const users = u.users || [];
      const plans: Record<string, number> = { trial: 0, claw: 0, claw_pro: 0, claw_team: 0 };
      users.forEach((user: any) => { const p = user.plan || "trial"; if (p in plans) plans[p]++; });
      setStats({ ...s, plans, users });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const plans = stats?.plans || {};
  const mrr = (plans.claw || 0) * 19 + (plans.claw_pro || 0) * 49 + (plans.claw_team || 0) * 99;

  const planConfig = [
    { key: "trial", label: "Trial", price: "Free (50 msgs)", icon: Zap, color: "text-[#9B9B9B]", bg: "bg-white/[0.02]", border: "border-black/[0.08]" },
    { key: "claw", label: "Claw", price: "$19/mo", icon: CreditCard, color: "text-green-600", bg: "bg-green-500/[0.03]", border: "border-green-500/10" },
    { key: "claw_pro", label: "Claw Pro", price: "$49/mo", icon: Crown, color: "text-blue-600", bg: "bg-blue-500/[0.03]", border: "border-blue-500/10" },
    { key: "claw_team", label: "Claw Team", price: "$99/mo", icon: Building, color: "text-amber-600", bg: "bg-amber-500/[0.03]", border: "border-amber-500/10" },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clawdos-accent/20 to-clawdos-accent/5 flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-clawdos-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>Billing & Plans</h1>
          <p className="text-[13px]" style={{ color: "var(--admin-text-muted)" }}>Subscription overview and revenue</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ color: "var(--admin-text-muted)" }} /> : (
        <>
          {/* MRR */}
          <div className="admin-card p-6 relative overflow-hidden">
            <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-muted)" }}>Monthly Recurring Revenue</p>
            <p className="text-4xl font-bold" style={{ color: "var(--admin-text)" }}>${mrr}<span className="text-lg" style={{ color: "var(--admin-text-muted)" }}>/mo</span></p>
            <p className="text-[11px] mt-1" style={{ color: "var(--admin-text-muted)" }}>
              {(plans.claw || 0) + (plans.claw_pro || 0) + (plans.claw_team || 0)} paying subscribers
              {stats?.totalCreditBalance ? `  -  $${stats.totalCreditBalance.toFixed(2)} total credit balance` : ""}
            </p>
          </div>

          {/* Plan cards */}
          <div className="grid grid-cols-4 gap-4">
            {planConfig.map(p => (
              <div key={p.key} className="admin-card p-5 text-center">
                <p.icon className={`w-5 h-5 mx-auto mb-2 ${p.color}`} />
                <p className="text-[12px] font-semibold mb-1" style={{ color: "var(--admin-text)" }}>{p.label}</p>
                <p className="text-2xl font-bold" style={{ color: "var(--admin-text)" }}>{(plans as any)[p.key] || 0}</p>
                <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{p.price}</p>
              </div>
            ))}
          </div>

          {/* Model costs reference */}
          <div className="admin-card p-5">
            <h3 className="text-[13px] font-semibold mb-3" style={{ color: "var(--admin-text)" }}>Model Cost Reference (10x markup)</h3>
            <div className="grid grid-cols-4 gap-3 text-[12px]">
              {[
                { model: "Kimi K2.5", cost: "$0.02/msg" },
                { model: "Sonnet 4", cost: "$0.15/msg" },
                { model: "GPT-4o", cost: "$0.20/msg" },
                { model: "Opus 4.5", cost: "$0.80/msg" },
              ].map(m => (
                <div key={m.model} className="p-3 rounded-xl" style={{ background: "var(--admin-bg-secondary)" }}>
                  <span className="font-medium" style={{ color: "var(--admin-text)" }}>{m.model}</span>
                  <div className="font-mono" style={{ color: "var(--admin-text-muted)" }}>{m.cost}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
