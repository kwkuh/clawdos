"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, Zap, Users, Tag, Loader2, X, CheckCircle, RefreshCw, ToggleLeft, ToggleRight } from "lucide-react";

const plans = [
  {
    id: "claw",
    name: "Claw",
    price: 19,
    credits: "$19",
    desc: "Pay-as-you-go AI credits",
    features: ["$19 in AI credits/mo", "All features included"],
    highlight: false,
    icon: Zap,
  },
  {
    id: "claw_pro",
    name: "Claw Pro",
    price: 49,
    credits: "$53.90",
    desc: "10% credit bonus",
    features: ["$49 in AI credits + 10% bonus = $53.90/mo", "All features included"],
    highlight: true,
    icon: Zap,
  },
  {
    id: "claw_team",
    name: "Claw Team",
    price: 99,
    credits: "$118.80",
    desc: "Team credits + 20% bonus",
    features: ["$99 in AI credits + 20% bonus = $118.80/mo", "5 team seats included"],
    highlight: false,
    icon: Users,
  },
];

interface CouponState {
  status: "idle" | "checking" | "valid" | "invalid";
  id?: string;
  label?: string;
  error?: string;
}

export default function BillingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<CouponState>({ status: "idle" });
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);

  // Auto top-up state
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(2);
  const [autoAmount, setAutoAmount] = useState("claw");
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);
  const [isPaidPlan, setIsPaidPlan] = useState(false);

  useEffect(() => {
    fetch("/api/usage").then(r => r.json()).then(d => {
      setAutoEnabled(d.autoTopupEnabled || false);
      setAutoThreshold(d.autoTopupThreshold || 2);
      setAutoAmount(d.autoTopupAmount || "claw");
      const plan = d.plan || null;
      setCurrentPlan(plan);
      setIsPaidPlan(plan && plan !== "trial" && plan !== "free");
    }).catch(() => {});
  }, []);

  const saveAutoTopup = async () => {
    setAutoLoading(true);
    try {
      await fetch("/api/billing/auto-topup", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: autoEnabled, threshold: autoThreshold, amount: autoAmount }),
      });
      setAutoSaved(true);
      setTimeout(() => setAutoSaved(false), 2000);
    } catch (_e) {} finally { setAutoLoading(false); }
  };

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCoupon({ status: "checking" });
    try {
      const res = await fetch("/api/billing/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setCoupon({ status: "valid", id: data.id, label: data.label });
      } else {
        setCoupon({ status: "invalid", error: data.error || "Invalid coupon" });
      }
    } catch (_e) {
      setCoupon({ status: "invalid", error: "Could not validate coupon" });
    }
  };

  const clearCoupon = () => {
    setCouponCode("");
    setCoupon({ status: "idle" });
  };

  const handleUpgrade = async (planId: string) => {
    setLoading(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: planId,
          couponCode: coupon.status === "valid" ? couponCode.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Checkout failed");
      }
    } catch (_e) {
      alert("Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-clawdos-bg noise">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-display-sm text-gradient-subtle mb-3">Choose your plan</h1>
          <p className="text-body-sm text-clawdos-text-secondary">
            Have a referral or discount code? Apply it below.
          </p>
        </div>

        {/* Coupon input */}
        <div className="max-w-sm mx-auto mb-10">
          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-clawdos-text-muted" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCoupon({ status: "idle" }); }}
                onKeyDown={(e) => e.key === "Enter" && validateCoupon()}
                placeholder="Coupon code"
                className="input-glass pl-9 pr-4 w-full uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
                disabled={coupon.status === "valid"}
              />
            </div>
            {coupon.status === "valid" ? (
              <button onClick={clearCoupon} className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
                <X className="w-4 h-4 text-clawdos-text-muted" />
              </button>
            ) : (
              <button
                onClick={validateCoupon}
                disabled={!couponCode.trim() || coupon.status === "checking"}
                className="btn-secondary px-4 py-2.5 text-sm flex items-center gap-1.5 whitespace-nowrap"
              >
                {coupon.status === "checking" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                Apply
              </button>
            )}
          </div>

          {coupon.status === "valid" && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{coupon.label} applied</span>
            </div>
          )}
          {coupon.status === "invalid" && (
            <p className="mt-2 text-xs text-red-400">{coupon.error}</p>
          )}
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isActive = currentPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border p-6 flex flex-col transition-all ${
                  isActive
                    ? "bg-clawdos-accent/[0.08] border-clawdos-accent/50 ring-1 ring-clawdos-accent/30"
                    : plan.highlight
                      ? "bg-clawdos-accent/[0.06] border-clawdos-accent/30"
                      : "bg-white/[0.02] border-white/10 hover:border-white/20"
                }`}
              >
                {/* Badges */}
                {isActive && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-semibold px-3 py-1 rounded-full bg-clawdos-accent text-white">
                    Current plan
                  </span>
                )}
                {!isActive && plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-semibold px-3 py-1 rounded-full bg-clawdos-accent text-white">
                    Most Popular
                  </span>
                )}

                <div className="mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                    isActive || plan.highlight ? "bg-clawdos-accent/20" : "bg-white/5"
                  }`}>
                    <Icon className={`w-5 h-5 ${isActive || plan.highlight ? "text-clawdos-accent" : "text-clawdos-text-secondary"}`} />
                  </div>
                  <div className="text-lg font-semibold text-clawdos-text-primary">{plan.name}</div>
                  <div className="text-xs text-clawdos-text-muted mt-0.5">{plan.desc}</div>
                </div>

                <div className="mb-5">
                  <span className="text-3xl font-bold text-clawdos-text-primary">${plan.price}</span>
                  <span className="text-clawdos-text-muted text-sm">/mo</span>
                  {coupon.status === "valid" && (
                    <div className="text-xs text-emerald-400 mt-1">{coupon.label} will be applied</div>
                  )}
                </div>

                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-clawdos-text-secondary">
                      <Check className="w-3.5 h-3.5 text-clawdos-accent shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {isActive ? (
                  <div className="w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 bg-clawdos-accent/10 border border-clawdos-accent/30 text-clawdos-accent">
                    <Check className="w-4 h-4" />
                    Active
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={loading !== null}
                    className={`w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                      plan.highlight
                        ? "btn-primary"
                        : "bg-white/5 border border-white/10 text-clawdos-text-primary hover:bg-white/10 hover:border-white/20"
                    }`}
                  >
                    {loading === plan.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {loading === plan.id ? "Redirecting..." : "Get started"}
                  </button>
                )}
              </div>
            );
          })}
        </div>


        {/* Auto Top-up Section */}
        {isPaidPlan && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.02] p-7 max-w-xl mx-auto">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-clawdos-text-secondary" />
              </div>
              <div>
                <h2 className="text-body font-semibold text-clawdos-text-primary">Auto Top-up</h2>
                <p className="text-micro text-clawdos-text-muted">Automatically refill credits when balance runs low</p>
              </div>
              <button
                onClick={() => setAutoEnabled(!autoEnabled)}
                className="ml-auto text-clawdos-accent hover:opacity-80 transition-opacity"
              >
                {autoEnabled
                  ? <ToggleRight className="w-8 h-8" />
                  : <ToggleLeft className="w-8 h-8 text-clawdos-text-muted" />}
              </button>
            </div>

            {autoEnabled && (
              <div className="space-y-4">
                <div>
                  <label className="text-micro text-clawdos-text-muted uppercase tracking-wider mb-2 block">
                    Trigger when balance below
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-clawdos-text-muted text-sm">$</span>
                    <input
                      type="number"
                      min={0.5}
                      max={50}
                      step={0.5}
                      value={autoThreshold}
                      onChange={e => setAutoThreshold(Number(e.target.value))}
                      className="input-glass w-28 text-center"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-micro text-clawdos-text-muted uppercase tracking-wider mb-2 block">
                    Refill with plan
                  </label>
                  <div className="flex gap-2">
                    {[
                      { id: "claw", label: "Claw $19" },
                      { id: "claw_pro", label: "Pro $49" },
                      { id: "claw_team", label: "Team $99" },
                    ].map(p => (
                      <button
                        key={p.id}
                        onClick={() => setAutoAmount(p.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                          autoAmount === p.id
                            ? "bg-clawdos-accent/10 border-clawdos-accent/40 text-clawdos-accent"
                            : "border-white/10 text-clawdos-text-secondary hover:border-white/20"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={saveAutoTopup}
              disabled={autoLoading}
              className="mt-5 btn-secondary text-sm px-5 py-2 flex items-center gap-1.5 disabled:opacity-50"
            >
              {autoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              {autoSaved ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> Saved</> : "Save settings"}
            </button>
          </div>
        )}

        {/* Footer note */}
        <p className="text-center text-xs text-clawdos-text-muted mt-8">
          Payments handled by Polar.sh * Global tax &amp; VAT included * Cancel anytime
        </p>
      </div>
    </div>
  );
}
