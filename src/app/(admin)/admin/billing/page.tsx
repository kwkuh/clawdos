"use client";
import { useState, useEffect } from "react";
import { CreditCard, Users, DollarSign, Loader2, Crown, Zap, Building } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BillingPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then(r => r.json()),
      fetch("/api/admin/users").then(r => r.json()),
    ]).then(([s, u]) => {
      const users = u.users || [];
      const plans = { trial: 0, starter: 0, pro: 0, team: 0 };
      users.forEach((user: any) => { const p = user.plan || "trial"; if (p in plans) (plans as any)[p]++; });
      setStats({ ...s, plans, users });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const plans = stats?.plans || {};
  const mrr = (plans.starter || 0) * 9 + (plans.pro || 0) * 19 + (plans.team || 0) * 39;

  const planConfig = [
    { key: "trial", label: "Trial", price: "Free (50 msgs)", icon: Zap, color: "text-[#9B9B9B]", bg: "bg-white/[0.02]", border: "border-black/[0.08]" },
    { key: "starter", label: "Starter", price: "$9/mo", icon: CreditCard, color: "text-blue-600", bg: "bg-blue-500/[0.03]", border: "border-blue-500/10" },
    { key: "pro", label: "Pro", price: "$19/mo", icon: Crown, color: "text-amber-600", bg: "bg-amber-500/[0.03]", border: "border-amber-500/10" },
    { key: "team", label: "Team", price: "$39/mo", icon: Building, color: "text-purple-600", bg: "bg-purple-500/[0.03]", border: "border-purple-500/10" },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-jarvis-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1A1A1A]">Billing & Plans</h1>
          <p className="text-body-sm text-[#9B9B9B]">Subscription overview and revenue</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-[#9B9B9B] mx-auto" /> : (
        <>
          {/* MRR Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-jarvis-accent/10 bg-gradient-to-r from-jarvis-accent/[0.04] to-transparent p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-jarvis-accent/[0.05] rounded-full blur-3xl" />
            <div className="relative">
              <p className="text-xs text-[#9B9B9B] uppercase tracking-wider mb-1">Monthly Recurring Revenue</p>
              <p className="text-4xl font-bold text-[#1A1A1A]">${mrr}<span className="text-lg text-[#9B9B9B]">/mo</span></p>
              <p className="text-xs text-[#9B9B9B] mt-1">{(plans.starter || 0) + (plans.pro || 0) + (plans.team || 0)} paying subscribers</p>
            </div>
          </div>

          {/* Plan Cards */}
          <div className="grid grid-cols-4 gap-4">
            {planConfig.map(p => (
              <div key={p.key} className={cn("rounded-2xl border p-5", p.bg, p.border)}>
                <div className="flex items-center gap-2 mb-3">
                  <p.icon className={cn("w-4 h-4", p.color)} />
                  <span className="text-xs font-semibold text-[#1A1A1A]">{p.label}</span>
                </div>
                <p className="text-2xl font-bold text-[#1A1A1A]">{(plans as any)[p.key] || 0}</p>
                <p className="text-[10px] text-[#9B9B9B] mt-0.5">{p.price}</p>
              </div>
            ))}
          </div>

          {/* Stripe Status */}
          <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3">Payment Processing</h3>
            <div className="flex items-center gap-3 px-4 py-3 bg-amber-500/[0.05] border border-amber-500/10 rounded-xl">
              <CreditCard className="w-5 h-5 text-amber-600" />
              <div>
                <p className="text-xs font-medium text-amber-600">Stripe Not Connected</p>
                <p className="text-[10px] text-[#9B9B9B]">Connect Stripe to enable subscription payments and credit top-ups</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
