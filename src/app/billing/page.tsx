"use client";

import { useEffect, useState, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

// ─── Types ──────────────────────────────────────────────────────────────────────────

type PlanSlug = "claw" | "claw_pro" | "claw_team";

interface BillingStatus {
  plan: string;
  planExpiresAt: string | null;
  creditBalance: string;
  totalCreditsAdded: string;
  trialMessagesUsed: number;
  trialMessagesLimit: number;
}

interface Plan {
  slug: PlanSlug;
  name: string;
  price: number;
  credits: number;
  bonus: number;
  seats: number;
  highlight?: boolean;
  features: string[];
}

// ─── Plan definitions ──────────────────────────────────────────────────────────────────

const PLANS: Plan[] = [
  {
    slug: "claw",
    name: "Claw",
    price: 19,
    credits: 19,
    bonus: 0,
    seats: 1,
    features: [
      "$19 in AI credits/month",
      "1 agent seat",
      "All integrations",
      "Scheduled tasks",
      "Telegram bot",
    ],
  },
  {
    slug: "claw_pro",
    name: "Pro",
    price: 49,
    credits: 49,
    bonus: 10,
    seats: 1,
    highlight: true,
    features: [
      "$49 in AI credits/month",
      "+10% bonus credits",
      "1 agent seat",
      "All integrations",
      "Priority processing",
      "Advanced memory",
    ],
  },
  {
    slug: "claw_team",
    name: "Team",
    price: 99,
    credits: 99,
    bonus: 20,
    seats: 5,
    features: [
      "$99 in AI credits/month",
      "+20% bonus credits",
      "5 agent seats",
      "All integrations",
      "Shared workspace",
      "Admin controls",
    ],
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────────────────

function SuccessBanner({ plan }: { plan: string }) {
  const planObj = PLANS.find((p) => p.slug === plan);
  return (
    <div className="mb-8 rounded-xl border border-green-500/30 bg-green-500/10 px-6 py-4 flex items-start gap-3">
      <svg className="mt-0.5 h-5 w-5 shrink-0 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div>
        <p className="font-medium text-green-300">Payment successful</p>
        <p className="mt-0.5 text-sm text-green-400/80">
          You're now on the {planObj?.name ?? plan} plan. Credits have been added to your account.
        </p>
      </div>
    </div>
  );
}

function PlanBadge({ plan }: { plan: string }) {
  const labels: Record<string, { label: string; color: string }> = {
    trial: { label: "Trial", color: "text-zinc-400 bg-zinc-800 border-zinc-700" },
    claw: { label: "Claw", color: "text-red-300 bg-red-950/40 border-red-800/50" },
    claw_pro: { label: "Pro", color: "text-amber-300 bg-amber-950/40 border-amber-800/50" },
    claw_team: { label: "Team", color: "text-violet-300 bg-violet-950/40 border-violet-800/50" },
  };
  const config = labels[plan] ?? labels["trial"];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

function AccountStatus({ status, onPortal }: { status: BillingStatus; onPortal: () => void }) {
  const balance = parseFloat(status.creditBalance);
  const totalAdded = parseFloat(status.totalCreditsAdded);
  const usedPercent = totalAdded > 0 ? Math.min(100, ((totalAdded - balance) / totalAdded) * 100) : 0;

  return (
    <div className="mb-10 rounded-2xl border border-white/8 bg-white/3 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">Current plan</p>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-white capitalize">{status.plan.replace("_", " ")}</h2>
            <PlanBadge plan={status.plan} />
          </div>
        </div>
        {status.plan !== "trial" && (
          <button
            onClick={onPortal}
            className="text-xs text-zinc-400 hover:text-white border border-white/10 hover:border-white/20 rounded-lg px-3 py-1.5 transition-all"
          >
            Manage billing ↗
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5 sm:grid-cols-4">
        <div className="rounded-xl bg-white/5 border border-white/8 p-4">
          <p className="text-xs text-zinc-500 mb-1">Credit balance</p>
          <p className="text-xl font-bold text-white">${balance.toFixed(2)}</p>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/8 p-4">
          <p className="text-xs text-zinc-500 mb-1">Total added</p>
          <p className="text-xl font-bold text-white">${totalAdded.toFixed(2)}</p>
        </div>
        {status.plan === "trial" && (
          <>
            <div className="rounded-xl bg-white/5 border border-white/8 p-4">
              <p className="text-xs text-zinc-500 mb-1">Trial messages</p>
              <p className="text-xl font-bold text-white">{status.trialMessagesUsed}<span className="text-sm text-zinc-400">/{status.trialMessagesLimit}</span></p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/8 p-4">
              <p className="text-xs text-zinc-500 mb-1">Trial remaining</p>
              <p className="text-xl font-bold text-white">{Math.max(0, status.trialMessagesLimit - status.trialMessagesUsed)}</p>
            </div>
          </>
        )}
        {status.plan !== "trial" && status.planExpiresAt && (
          <div className="rounded-xl bg-white/5 border border-white/8 p-4">
            <p className="text-xs text-zinc-500 mb-1">Renews</p>
            <p className="text-sm font-semibold text-white">
              {new Date(status.planExpiresAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
        )}
      </div>

      {totalAdded > 0 && (
        <div>
          <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
            <span>Credits used</span>
            <span>{usedPercent.toFixed(0)}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${usedPercent}%`,
                background: usedPercent > 80 ? "#ef4444" : usedPercent > 50 ? "#f59e0b" : "#e11d48",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  currentPlan,
  loading,
  onSelect,
}: {
  plan: Plan;
  currentPlan: string;
  loading: string | null;
  onSelect: (slug: PlanSlug) => void;
}) {
  const isCurrent = currentPlan === plan.slug;
  const isLoading = loading === plan.slug;

  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-6 transition-all duration-200 ${
        plan.highlight
          ? "border-red-800/60 bg-red-950/20 shadow-lg shadow-red-950/20"
          : "border-white/8 bg-white/3 hover:border-white/15 hover:bg-white/5"
      }`}
    >
      {plan.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-red-600 px-3 py-0.5 text-xs font-semibold text-white">Most popular</span>
        </div>
      )}

      <div className="mb-5">
        <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">{plan.name}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white">${plan.price}</span>
          <span className="text-zinc-500">/mo</span>
        </div>
        {plan.bonus > 0 && (
          <p className="mt-1 text-xs text-green-400">+{plan.bonus * 100}% bonus credits included</p>
        )}
      </div>

      <ul className="mb-6 space-y-2 flex-1">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
            <svg className="h-3.5 w-3.5 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            {f}
          </li>
        ))}
      </ul>

      <button
        onClick={() => !isCurrent && onSelect(plan.slug)}
        disabled={isCurrent || isLoading}
        className={`w-full rounded-xl py-2.5 text-sm font-medium transition-all duration-200 ${
          isCurrent
            ? "cursor-default border border-white/10 text-zinc-500"
            : plan.highlight
            ? "bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-900/40"
            : "border border-white/10 text-white hover:border-white/20 hover:bg-white/5"
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Redirecting...
          </span>
        ) : isCurrent ? (
          "Current plan"
        ) : (
          `Upgrade to ${plan.name}`
        )}
      </button>
    </div>
  );
}

// ─── Main page (inner — uses useSearchParams) ──────────────────────────────────────────────────

function BillingPageInner() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const successParam = searchParams.get("success");

  const [billingStatus, setBillingStatus] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponValid, setCouponValid] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  // redirect unauthenticated
  useEffect(() => {
    if (authStatus === "unauthenticated") router.replace("/login");
  }, [authStatus, router]);

  // fetch billing status
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    fetch("/api/billing/status")
      .then((r) => r.json())
      .then(setBillingStatus)
      .catch(() => setError("Could not load billing information."));
  }, [authStatus]);

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    setCouponValid(false);
    try {
      const res = await fetch("/api/billing/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (data.valid) {
        setCouponValid(true);
      } else {
        setCouponError(data.error || "Invalid or expired coupon code.");
      }
    } catch {
      setCouponError("Could not validate coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSelectPlan = async (slug: PlanSlug) => {
    setLoading(slug);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: slug,
          couponCode: couponValid ? couponCode.trim().toUpperCase() : undefined,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Failed to create checkout session.");
        setLoading(null);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(null);
    }
  };

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/billing/portal");
      const data = await res.json();
      if (data.url) window.open(data.url, "_blank");
      else setError(data.error || "Could not open billing portal.");
    } catch {
      setError("Could not open billing portal.");
    } finally {
      setPortalLoading(false);
    }
  };

  if (authStatus === "loading" || !billingStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
      </div>
    );
  }

  const currentPlan = billingStatus.plan;

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          <button
            onClick={() => router.back()}
            className="mb-6 flex items-center gap-1.5 text-sm text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h1 className="text-2xl font-semibold text-white">Billing &amp; Plans</h1>
          <p className="mt-1 text-sm text-zinc-400">Manage your subscription, credits, and billing settings.</p>
        </div>

        {/* Success banner */}
        {successParam === "1" && <SuccessBanner plan={currentPlan} />}

        {/* Error banner */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-800/40 bg-red-950/20 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Account status */}
        <AccountStatus status={billingStatus} onPortal={handlePortal} />

        {/* Divider */}
        <div className="mb-8">
          <p className="text-sm font-medium text-zinc-400">
            {currentPlan === "trial" ? "Choose a plan to get started" : "Change your plan"}
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-10">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.slug}
              plan={plan}
              currentPlan={currentPlan}
              loading={loading}
              onSelect={handleSelectPlan}
            />
          ))}
        </div>

        {/* Coupon */}
        <div className="rounded-2xl border border-white/8 bg-white/3 p-6">
          <p className="text-sm font-medium text-white mb-3">Coupon code</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase());
                setCouponError(null);
                setCouponValid(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && validateCoupon()}
              placeholder="e.g. 100KUKUH"
              className={`flex-1 rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-all ${
                couponValid
                  ? "border-green-600/60 focus:border-green-500"
                  : couponError
                  ? "border-red-700/60 focus:border-red-500"
                  : "border-white/10 focus:border-white/25"
              }`}
            />
            <button
              onClick={validateCoupon}
              disabled={couponLoading || !couponCode.trim()}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white hover:border-white/20 hover:bg-white/5 transition-all disabled:opacity-40"
            >
              {couponLoading ? "..." : "Apply"}
            </button>
          </div>
          {couponValid && (
            <p className="mt-2 text-xs text-green-400 flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Coupon valid — will be applied at checkout
            </p>
          )}
          {couponError && <p className="mt-2 text-xs text-red-400">{couponError}</p>}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-zinc-600">
          Payments processed by Polar.sh · All prices in USD · Cancel anytime from billing portal
        </p>
      </div>
    </div>
  );
}

// ─── Page (with Suspense for useSearchParams) ───────────────────────────────────────────────

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-950">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
        </div>
      }
    >
      <BillingPageInner />
    </Suspense>
  );
}
