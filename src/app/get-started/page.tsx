"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shell, ArrowRight, ArrowLeft, Heart, Briefcase, Palette, Code,
  GraduationCap, ShieldCheck, MessageSquare, Brain, Zap, Coffee,
  Globe, Send, Bot, Key, Sparkles, Loader2, Check, CreditCard, Star
} from "lucide-react";

const presetNames = ["Jarvis", "Atlas", "Nova", "Sage", "Echo"];

const personalities = [
  { id: "friendly", name: "Friendly & Warm", desc: "Like chatting with a smart friend", icon: Heart, color: "text-pink-400" },
  { id: "professional", name: "Professional", desc: "Focused, efficient, straight to the point", icon: Briefcase, color: "text-blue-400" },
  { id: "creative", name: "Creative & Playful", desc: "Imaginative, thinks outside the box", icon: Palette, color: "text-purple-400" },
  { id: "technical", name: "Technical Expert", desc: "Precise, detailed, data-driven", icon: Code, color: "text-emerald-400" },
  { id: "mentor", name: "Mentor & Coach", desc: "Encouraging, helps you grow", icon: GraduationCap, color: "text-amber-400" },
  { id: "assistant", name: "Executive Assistant", desc: "Organized, anticipates your needs", icon: ShieldCheck, color: "text-cyan-400" },
];

const useCases = [
  { id: "coding", name: "Coding", desc: "Write, debug, review code", icon: Code },
  { id: "writing", name: "Writing", desc: "Emails, articles, copy", icon: MessageSquare },
  { id: "research", name: "Research", desc: "Deep dives, summaries", icon: Brain },
  { id: "business", name: "Business", desc: "Planning, decisions", icon: Briefcase },
  { id: "creative", name: "Creative", desc: "Brainstorm, ideate", icon: Palette },
  { id: "learning", name: "Learning", desc: "Explain concepts", icon: GraduationCap },
  { id: "productivity", name: "Productivity", desc: "Tasks, automation", icon: Zap },
  { id: "general", name: "General", desc: "A bit of everything", icon: Coffee },
];

const channels = [
  { id: "web", name: "Web Chat", desc: "Chat directly in your browser", icon: Globe, tag: "Default" },
  { id: "telegram-managed", name: "Telegram (Instant)", desc: "Use our shared bot \u2014 zero setup", icon: Send, tag: "Easy" },
  { id: "telegram-own", name: "Telegram (Your Own Bot)", desc: "Your personal bot via @BotFather \u2014 full control", icon: Bot, tag: "Custom" },
];

const aiModes = [
  { id: "managed", name: "Jarvis AI", desc: "Powered by best-in-class models \u2014 no key needed", icon: Sparkles, tag: "Recommended" },
  { id: "byok", name: "Bring Your Own Key", desc: "Use your own API key", icon: Key, tag: "BYOK" },
];

const plans = [
  {
    slug: "claw",
    name: "Claw",
    price: 19,
    tagline: "Get started",
    features: ["$19 in AI credits/mo", "All integrations", "Scheduled tasks", "Web + Telegram"],
    highlight: false,
    badge: null,
  },
  {
    slug: "claw_pro",
    name: "Pro",
    price: 49,
    tagline: "Most popular",
    features: ["$49 in AI credits/mo", "+10% bonus credits", "Priority processing", "All Claw features"],
    highlight: true,
    badge: "Most popular",
  },
  {
    slug: "claw_team",
    name: "Team",
    price: 99,
    tagline: "Scale up",
    features: ["$99 in AI credits/mo", "+20% bonus credits", "5 agent seats", "All Pro features"],
    highlight: false,
    badge: null,
  },
];

const steps = ["Name", "Personality", "Use Case", "Channel", "AI Brain", "Create Account", "Choose Plan"];

export default function GetStartedPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [agentName, setAgentName] = useState("Jarvis");
  const [personality, setPersonality] = useState("");
  const [useCase, setUseCase] = useState("");
  const [channel, setChannel] = useState("web");
  const [aiMode, setAiMode] = useState("managed");
  const [apiKey, setApiKey] = useState("");
  const [botToken, setBotToken] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [planLoading, setPlanLoading] = useState<string | null>(null);
  const [trialCode, setTrialCode] = useState("");
  const [trialCodeLoading, setTrialCodeLoading] = useState(false);
  const [trialCodeError, setTrialCodeError] = useState("");
  const [trialCodeValid, setTrialCodeValid] = useState(false);

  const canNext = () => {
    if (step === 0) return agentName.trim().length > 0;
    if (step === 1) return personality !== "";
    if (step === 2) return useCase !== "";
    if (step === 3) return channel !== "" && (channel !== "telegram-own" || botToken.trim().length > 10);
    if (step === 4) return aiMode !== "" && (aiMode !== "byok" || apiKey.trim().length > 5);
    if (step === 5) return email && password && name;
    return true;
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        name,
        action: "register",
        agentName,
        agentPersonality: personality,
        agentUseCase: useCase,
        channel,
        aiMode,
        apiKey: aiMode === "byok" ? apiKey : "",
        botToken: channel === "telegram-own" ? botToken : "",
      });
      if (res?.error) {
        setError(res.error === "CredentialsSignin" ? "Email already exists" : "Something went wrong");
      } else {
        setStep(6);
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (slug: string) => {
    setPlanLoading(slug);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: slug, returnTo: "onboarding" }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setPlanLoading(null);
      }
    } catch {
      setPlanLoading(null);
    }
  };

  const redeemTrialCode = async () => {
    if (!trialCode.trim()) return;
    setTrialCodeLoading(true);
    setTrialCodeError("");
    setTrialCodeValid(false);
    try {
      const res = await fetch("/api/billing/redeem-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trialCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTrialCodeValid(true);
        setTimeout(() => router.push("/creating-agent"), 800);
      } else {
        setTrialCodeError(data.error || "Invalid or expired code.");
      }
    } catch {
      setTrialCodeError("Could not validate code. Try again.");
    }
    setTrialCodeLoading(false);
  };

  return (
    <div className="min-h-screen bg-jarvis-bg flex flex-col items-center justify-center relative overflow-hidden noise">
      <div className="absolute top-[-30%] left-[-10%] w-[600px] h-[600px] bg-white/40 rounded-full blur-[200px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-jarvis-accent/[0.04] rounded-full blur-[160px]" />

      <div className="w-full max-w-[520px] mx-auto px-6 relative z-10">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <Shell className="w-4.5 h-4.5 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-jarvis-text-primary">
            Jarvis<span className="text-jarvis-accent">.md</span>
          </span>
        </Link>

        {/* Progress dots — steps 0–5 only */}
        {step < 6 && (
          <div className="flex items-center gap-1.5 mb-8 justify-center">
            {steps.slice(0, 6).map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < step ? "bg-jarvis-accent" : i === step ? "bg-jarvis-accent/70 w-6" : "bg-white/10"
                }`} />
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {/* Step 0: Name */}
            {step === 0 && (
              <div className="text-center">
                <h2 className="text-display-sm text-gradient-subtle mb-2">Name your agent</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6">Give your AI a name that feels right</p>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="input-glass text-center text-lg mb-4 w-full"
                  placeholder="Agent name..."
                  maxLength={20}
                  autoFocus
                />
                <div className="flex gap-2 justify-center flex-wrap">
                  {presetNames.map((n) => (
                    <button
                      key={n}
                      onClick={() => setAgentName(n)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                        agentName === n
                          ? "bg-jarvis-accent/20 border border-jarvis-accent/40 text-jarvis-accent"
                          : "bg-white/5 border border-white/10 text-jarvis-text-secondary hover:border-white/20"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Personality */}
            {step === 1 && (
              <div>
                <h2 className="text-display-sm text-gradient-subtle mb-2 text-center">Choose personality</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6 text-center">How should {agentName} communicate?</p>
                <div className="grid grid-cols-2 gap-3">
                  {personalities.map((p) => {
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setPersonality(p.id)}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          personality === p.id
                            ? "bg-jarvis-accent/10 border-jarvis-accent/40"
                            : "bg-white/[0.02] border-white/10 hover:border-white/20"
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${p.color} mb-2`} />
                        <div className="text-sm font-medium text-jarvis-text-primary">{p.name}</div>
                        <div className="text-xs text-jarvis-text-muted mt-0.5">{p.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Use Case */}
            {step === 2 && (
              <div>
                <h2 className="text-display-sm text-gradient-subtle mb-2 text-center">Primary use case</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6 text-center">What will you use {agentName} for most?</p>
                <div className="grid grid-cols-2 gap-3">
                  {useCases.map((u) => {
                    const Icon = u.icon;
                    return (
                      <button
                        key={u.id}
                        onClick={() => setUseCase(u.id)}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          useCase === u.id
                            ? "bg-jarvis-accent/10 border-jarvis-accent/40"
                            : "bg-white/[0.02] border-white/10 hover:border-white/20"
                        }`}
                      >
                        <Icon className="w-5 h-5 text-jarvis-text-secondary mb-2" />
                        <div className="text-sm font-medium text-jarvis-text-primary">{u.name}</div>
                        <div className="text-xs text-jarvis-text-muted mt-0.5">{u.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Channel */}
            {step === 3 && (
              <div>
                <h2 className="text-display-sm text-gradient-subtle mb-2 text-center">How do you want to chat?</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6 text-center">You can always add more channels later</p>
                <div className="space-y-3">
                  {channels.map((c) => {
                    const Icon = c.icon;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setChannel(c.id)}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${
                          channel === c.id
                            ? "bg-jarvis-accent/10 border-jarvis-accent/40"
                            : "bg-white/[0.02] border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          channel === c.id ? "bg-jarvis-accent/20" : "bg-white/5"
                        }`}>
                          <Icon className={`w-5 h-5 ${channel === c.id ? "text-jarvis-accent" : "text-jarvis-text-secondary"}`} />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-jarvis-text-primary">{c.name}</div>
                          <div className="text-xs text-jarvis-text-muted mt-0.5">{c.desc}</div>
                        </div>
                        {c.tag && (
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            channel === c.id ? "bg-jarvis-accent/20 text-jarvis-accent" : "bg-white/5 text-jarvis-text-muted"
                          }`}>{c.tag}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {channel === "telegram-own" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4"
                  >
                    <label className="text-micro text-jarvis-text-muted block mb-1.5">Bot Token from @BotFather</label>
                    <input
                      type="password"
                      value={botToken}
                      onChange={(e) => setBotToken(e.target.value)}
                      className="input-glass w-full"
                      placeholder="1234567890:ABCdefGHI..."
                      autoFocus
                    />
                    <p className="text-xs text-jarvis-text-muted mt-1.5">
                      Open Telegram → <span className="text-jarvis-text-secondary">@BotFather</span> → /newbot → paste the token here.
                    </p>
                  </motion.div>
                )}
              </div>
            )}

            {/* Step 4: AI Brain */}
            {step === 4 && (
              <div>
                <h2 className="text-display-sm text-gradient-subtle mb-2 text-center">Power your agent</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6 text-center">Choose how {agentName} thinks</p>
                <div className="space-y-3">
                  {aiModes.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setAiMode(m.id)}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${
                          aiMode === m.id
                            ? "bg-jarvis-accent/10 border-jarvis-accent/40"
                            : "bg-white/[0.02] border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          aiMode === m.id ? "bg-jarvis-accent/20" : "bg-white/5"
                        }`}>
                          <Icon className={`w-5 h-5 ${aiMode === m.id ? "text-jarvis-accent" : "text-jarvis-text-secondary"}`} />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-jarvis-text-primary">{m.name}</div>
                          <div className="text-xs text-jarvis-text-muted mt-0.5">{m.desc}</div>
                        </div>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          aiMode === m.id ? "bg-jarvis-accent/20 text-jarvis-accent" : "bg-white/5 text-jarvis-text-muted"
                        }`}>{m.tag}</span>
                      </button>
                    );
                  })}
                </div>
                {aiMode === "byok" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4">
                    <label className="text-micro text-jarvis-text-muted block mb-1.5">API Key</label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="input-glass w-full"
                      placeholder="sk-..."
                    />
                    <p className="text-xs text-jarvis-text-muted mt-1.5">Your key is encrypted and never shared.</p>
                  </motion.div>
                )}
              </div>
            )}

            {/* Step 5: Create Account */}
            {step === 5 && (
              <div>
                <h2 className="text-display-sm text-gradient-subtle mb-2 text-center">Almost there!</h2>
                <p className="text-body-sm text-jarvis-text-secondary mb-6 text-center">Create an account to save {agentName}</p>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="text-micro text-jarvis-text-muted block mb-1.5">Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-glass w-full" placeholder="Your name" required />
                  </div>
                  <div>
                    <label className="text-micro text-jarvis-text-muted block mb-1.5">Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-glass w-full" placeholder="you@email.com" required />
                  </div>
                  <div>
                    <label className="text-micro text-jarvis-text-muted block mb-1.5">Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-glass w-full" placeholder="Minimum 6 characters" minLength={6} required />
                  </div>
                  {error && <div className="badge bg-red-500/10 text-red-400 border-red-500/20 w-full text-center py-2">{error}</div>}
                  <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    Continue to checkout
                  </button>
                </form>
                <p className="text-center text-xs text-jarvis-text-muted mt-4">
                  Already have an account?{" "}
                  <Link href="/login" className="text-jarvis-accent hover:underline">Sign in</Link>
                </p>
              </div>
            )}

            {/* Step 6: Choose Plan — conversion-first layout */}
            {step === 6 && (
              <div>
                {/* Header */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-jarvis-accent/10 border border-jarvis-accent/20 mb-4">
                    <Check className="w-3.5 h-3.5 text-jarvis-accent" />
                    <span className="text-xs text-jarvis-accent font-medium">Account created</span>
                  </div>
                  <h2 className="text-display-sm text-gradient-subtle mb-1">Activate {agentName}</h2>
                  <p className="text-body-sm text-jarvis-text-secondary">
                    Choose a plan to unlock full access. Cancel anytime.
                  </p>
                </div>

                {/* Plan cards — full width, stacked, conversion-first */}
                <div className="space-y-2.5">
                  {plans.map((plan) => {
                    const isLoading = planLoading === plan.slug;
                    return (
                      <button
                        key={plan.slug}
                        onClick={() => handleSelectPlan(plan.slug)}
                        disabled={planLoading !== null}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all group ${
                          plan.highlight
                            ? "border-jarvis-accent/50 bg-jarvis-accent/[0.07] hover:bg-jarvis-accent/[0.11] shadow-[0_0_24px_rgba(var(--color-jarvis-accent-rgb),0.08)]"
                            : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.04]"
                        } disabled:opacity-50`}
                      >
                        {/* Left: icon */}
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          plan.highlight ? "bg-jarvis-accent/20" : "bg-white/5"
                        }`}>
                          {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin text-jarvis-accent" />
                          ) : plan.highlight ? (
                            <Star className="w-4 h-4 text-jarvis-accent" />
                          ) : (
                            <CreditCard className="w-4 h-4 text-jarvis-text-secondary" />
                          )}
                        </div>

                        {/* Middle: name + features */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-sm font-semibold ${
                              plan.highlight ? "text-jarvis-text-primary" : "text-jarvis-text-primary"
                            }`}>{plan.name}</span>
                            {plan.badge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-jarvis-accent/20 text-jarvis-accent uppercase tracking-widest">{plan.badge}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                            {plan.features.slice(0, 2).map((f) => (
                              <span key={f} className="text-[11px] text-jarvis-text-muted">{f}</span>
                            ))}
                          </div>
                        </div>

                        {/* Right: price + arrow */}
                        <div className="text-right shrink-0 flex flex-col items-end gap-1">
                          <div>
                            <span className="text-lg font-bold text-jarvis-text-primary">${plan.price}</span>
                            <span className="text-xs text-jarvis-text-muted">/mo</span>
                          </div>
                          <ArrowRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${
                            plan.highlight ? "text-jarvis-accent" : "text-jarvis-text-muted"
                          }`} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Trust signals */}
                <div className="flex items-center justify-center gap-4 mt-4 text-[11px] text-jarvis-text-muted">
                  <span>\u2022 Cancel anytime</span>
                  <span>\u2022 Polar.sh secure checkout</span>
                  <span>\u2022 Instant access</span>
                </div>

                {/* Trial via code */}
                <div className="mt-5 pt-4 border-t border-white/[0.06]">
                  <p className="text-xs text-jarvis-text-muted text-center mb-3">Have a referral or trial code?</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={trialCode}
                      onChange={e => { setTrialCode(e.target.value.toUpperCase()); setTrialCodeError(""); setTrialCodeValid(false); }}
                      onKeyDown={e => e.key === "Enter" && redeemTrialCode()}
                      placeholder="ENTER CODE"
                      maxLength={32}
                      className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-jarvis-text-primary placeholder-white/20 font-mono tracking-widest uppercase focus:outline-none focus:border-jarvis-accent/40 transition-colors"
                    />
                    <button
                      onClick={redeemTrialCode}
                      disabled={trialCodeLoading || trialCode.trim().length < 3}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-jarvis-text-secondary hover:bg-white/[0.10] disabled:opacity-40 transition-all flex items-center gap-1.5"
                    >
                      {trialCodeLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : trialCodeValid ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : "Apply"}
                    </button>
                  </div>
                  {trialCodeError && <p className="mt-1.5 text-xs text-red-400">{trialCodeError}</p>}
                  {trialCodeValid && <p className="mt-1.5 text-xs text-emerald-400 text-center">Code applied — activating your trial…</p>}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav — steps 0–4 */}
        {step < 5 && (
          <div className="flex justify-between mt-8">
            <button
              onClick={() => setStep(Math.max(0, step - 1))}
              className={`flex items-center gap-1.5 text-sm text-jarvis-text-secondary hover:text-jarvis-text-primary transition ${
                step === 0 ? "opacity-0 pointer-events-none" : ""
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canNext()}
              className="btn-primary flex items-center gap-1.5 text-sm px-5"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step > 0 && step < 5 && (
          <div className="flex items-center justify-center gap-3 mt-6 text-xs text-jarvis-text-muted">
            {agentName && <span className="px-2 py-0.5 rounded bg-white/5">{agentName}</span>}
            {personality && <span className="px-2 py-0.5 rounded bg-white/5">{personality}</span>}
            {useCase && step > 2 && <span className="px-2 py-0.5 rounded bg-white/5">{useCase}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
