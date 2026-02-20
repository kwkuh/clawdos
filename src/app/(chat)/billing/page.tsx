"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Check, Zap, Crown, Users, CreditCard, ArrowRight, Sparkles } from "lucide-react";

const PLANS = [
  {
    id: "claw",
    name: "Claw",
    price: 19,
    credits: 19,
    bonus: 0,
    effectiveCredits: 19,
    highlight: false,
    icon: Zap,
    color: "text-blue-400",
    borderColor: "border-white/[0.08]",
    perks: [
      "~950 Kimi K2.5 messages",
      "~127 Claude Sonnet messages",
      "Private agent with custom persona",
      "Telegram integration",
      "All model access",
    ],
  },
  {
    id: "claw_pro",
    name: "Claw Pro",
    price: 49,
    credits: 49,
    bonus: 10,
    effectiveCredits: 53.9,
    highlight: true,
    icon: Crown,
    color: "text-jarvis-accent",
    borderColor: "border-jarvis-accent/30",
    perks: [
      "~2,695 Kimi K2.5 messages",
      "~359 Claude Sonnet messages",
      "+10% credit bonus",
      "Private agent with custom persona",
      "Telegram integration",
      "All model access",
    ],
  },
  {
    id: "claw_team",
    name: "Claw Team",
    price: 99,
    credits: 99,
    bonus: 20,
    effectiveCredits: 118.8,
    highlight: false,
    icon: Users,
    color: "text-emerald-400",
    borderColor: "border-white/[0.08]",
    perks: [
      "~5,940 Kimi K2.5 messages",
      "~792 Claude Sonnet messages",
      "+20% credit bonus",
      "5 team seats",
      "Private agents for each member",
      "All model access",
    ],
  },
];

export default function BillingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/billing/status").then(r => r.json()).then(setStatus).catch(() => {});
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("success")) {
      setSuccess(true);
    }
  }, []);

  const handleUpgrade = async (planId: string) => {
    setLoading(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: planId }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch {
      setLoading(null);
    }
  };

  const handlePortal = async () => {
    const res = await fetch("/api/billing/portal");
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  const currentPlan = status?.plan || "trial";
  const balance = Number(status?.creditBalance || 0);

  return (
    <div className="min-h-screen bg-jarvis-bg">
      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-display-sm text-gradient-subtle mb-3">
            Credits power your agent
          </h1>
          <p className="text-body text-jarvis-text-secondary max-w-lg mx-auto">
            Every plan gives you the same private agent experience. More credits = more conversations.
          </p>
        </div>

        {/* Success banner */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-body-sm text-center"
          >
            ✅ Subscription activated — your credits have been added.
          </motion.div>
        )}

        {/* Current balance */}
        <div className="mb-10 p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] flex items-center justify-between">
          <div>
            <div className="text-micro text-jarvis-text-muted uppercase tracking-widest mb-1">Current balance</div>
            <div className="text-display-xs text-jarvis-text-primary font-medium">${balance.toFixed(2)}</div>
            <div className="text-micro text-jarvis-text-muted mt-1 capitalize">
              Plan: <span className="text-jarvis-text-secondary">{currentPlan}</span>
              {status?.trialMessagesUsed !== undefined && currentPlan === "trial" &&
                ` · ${status.trialMessagesUsed}/${status.trialMessagesLimit} trial messages used`}
            </div>
          </div>
          {currentPlan !== "trial" && (
            <button onClick={handlePortal} className="btn-ghost text-body-sm flex items-center gap-2">
              <CreditCard className="w-4 h-4" /> Manage billing
            </button>
          )}
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl border p-6 flex flex-col ${plan.borderColor} ${plan.highlight ? "bg-jarvis-accent/[0.04]" : "bg-white/[0.02]"}`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="text-[11px] font-medium bg-jarvis-accent text-white px-3 py-1 rounded-full">Most Popular</span>
                </div>
              )}

              <div className="mb-5">
                <plan.icon className={`w-6 h-6 mb-3 ${plan.color}`} />
                <div className="text-body font-medium text-jarvis-text-primary">{plan.name}</div>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-semibold text-jarvis-text-primary">${plan.price}</span>
                  <span className="text-jarvis-text-muted text-body-sm">/month</span>
                </div>
                {plan.bonus > 0 && (
                  <div className="mt-1 text-[11px] text-emerald-400">+{plan.bonus}% bonus → ${plan.effectiveCredits.toFixed(2)} effective credits</div>
                )}
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.perks.map(perk => (
                  <li key={perk} className="flex items-start gap-2 text-body-sm text-jarvis-text-secondary">
                    <Check className="w-3.5 h-3.5 mt-0.5 text-jarvis-accent flex-shrink-0" />
                    {perk}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={!!loading || currentPlan === plan.id}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-body-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed
                  ${currentPlan === plan.id
                    ? "bg-white/[0.06] text-jarvis-text-muted cursor-default"
                    : plan.highlight
                      ? "bg-jarvis-accent text-white hover:bg-jarvis-accent/90"
                      : "bg-white/[0.06] text-jarvis-text-primary hover:bg-white/[0.10] border border-white/[0.08]"
                  }`}
              >
                {loading === plan.id ? (
                  <span className="animate-pulse">Redirecting...</span>
                ) : currentPlan === plan.id ? (
                  "Current plan"
                ) : (
                  <><ArrowRight className="w-4 h-4" /> Get {plan.name}</>
                )}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Model pricing reference */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <div className="text-body-sm text-jarvis-text-muted mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Credit cost per message (approximate)
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { model: "Kimi K2.5", cost: "$0.02" },
              { model: "Claude Sonnet", cost: "$0.15" },
              { model: "GPT-4o", cost: "$0.20" },
              { model: "Claude Opus", cost: "$0.80" },
            ].map(m => (
              <div key={m.model} className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="text-body-sm font-medium text-jarvis-text-primary">{m.cost}</div>
                <div className="text-micro text-jarvis-text-muted mt-0.5">{m.model}</div>
              </div>
            ))}
          </div>
          <p className="text-micro text-jarvis-text-muted mt-4">
            1 credit = $1. Costs vary by message length and model. Above are estimates for a typical message (~200 tokens in/out).
          </p>
        </div>

      </div>
    </div>
  );
}
