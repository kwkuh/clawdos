"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, Zap, Shield, Bot, Sparkles, Globe, Cpu, Code, Clock, ChevronRight, Anchor, Waves, Shell } from "lucide-react";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

const features = [
  { icon: Globe, title: "Multi-Model Routing", desc: "Claude, GPT, Gemini, Kimi — auto-route to the best model for each task." },
  { icon: Shield, title: "Encrypted BYOK", desc: "Your API keys secured with AES-256. We never access or log your data." },
  { icon: Bot, title: "Agent Orchestration", desc: "Chain models, tools, and skills together. Workflows that think and act." },
  { icon: Clock, title: "Always On, 24/7", desc: "Auto-restart, auto-heal, zero downtime. Your agent never sleeps." },
  { icon: Code, title: "Developer API", desc: "OpenAI-compatible endpoint. Drop-in replacement with existing SDKs." },
  { icon: Cpu, title: "Persistent Memory", desc: "Context preserved across sessions. No more repeating yourself." },
];

const useCases = [
  "Summarize emails", "Draft replies", "Analyze datasets", "Generate reports", "Write code",
  "Schedule meetings", "Research competitors", "Create presentations", "Monitor alerts", "Track OKRs",
  "Translate messages", "Answer tickets", "Plan your week", "Manage subscriptions",
  "Summarize emails", "Draft replies", "Analyze datasets", "Generate reports", "Write code",
  "Schedule meetings", "Research competitors", "Create presentations", "Monitor alerts", "Track OKRs",
];

function ClawIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2C6 5 4 8 4 12c0 5 4 9 8 10" />
      <path d="M15 2c3 3 5 6 5 10 0 5-4 9-8 10" />
      <path d="M12 12c-2-3-5-4-7-3" />
      <path d="M12 12c2-3 5-4 7-3" />
      <circle cx="12" cy="15" r="2" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* Deep sea ambient */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[5%] w-[700px] h-[700px] bg-jarvis-sea/40 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-25%] right-[0%] w-[600px] h-[600px] bg-jarvis-accent/[0.04] rounded-full blur-[180px]" />
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-jarvis-sea-deep/50 rounded-full blur-[250px]" />
      </div>

      {/* === NAV === */}
      <nav className="relative z-20 flex items-center justify-between max-w-6xl mx-auto px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <Shell className="w-4.5 h-4.5 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-jarvis-text-primary">Jarvis<span className="text-jarvis-accent">.md</span></span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/get-started" className="btn-ghost text-body-sm">Log in</Link>
          <Link href="/get-started" className="btn-primary flex items-center gap-2">
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* === HERO === */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-24 text-center">
        <motion.div {...fade(0)}>
          <div className="badge mb-8">
            <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
            <span>Now in Beta — Free with BYOK</span>
          </div>
        </motion.div>

        <motion.h1 {...fade(0.1)} className="text-display-xl sm:text-[5.5rem] leading-[1.02] tracking-[-0.035em] font-bold mb-6">
          <span className="text-gradient-subtle">AI Agents</span>
          <br />
          <span className="text-gradient-primary">For the Masses.</span>
        </motion.h1>

        <motion.p {...fade(0.2)} className="text-body-lg text-jarvis-text-secondary max-w-lg mx-auto mb-10 leading-relaxed">
          Deploy a personal AI agent that thinks, remembers, and acts.
          No terminal. No Docker. No DevOps. Under 60 seconds.
        </motion.p>

        <motion.div {...fade(0.3)} className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/get-started" className="btn-primary flex items-center gap-2 px-8 py-3.5 text-base">
            Deploy Your Agent <ArrowRight className="w-4 h-4" />
          </Link>
          <a href="#pricing" className="btn-secondary flex items-center gap-2">
            View Pricing <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>

        {/* Chat preview — ocean-tinted */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-24 rounded-2xl border border-white/[0.06] overflow-hidden bg-gradient-to-b from-jarvis-sea/20 to-jarvis-bg glow-sea max-w-2xl mx-auto"
        >
          <div className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-jarvis-accent/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
            </div>
            <span className="text-micro text-jarvis-text-muted font-mono">jarvis.md/chat</span>
          </div>
          <div className="p-6 space-y-5">
            <div className="flex justify-end">
              <div className="bg-jarvis-accent/10 border border-jarvis-accent/15 rounded-2xl rounded-tr-md px-4 py-2.5 max-w-[280px]">
                <p className="text-body-sm text-jarvis-text-primary">Analyze Q4 revenue and find the top 3 growth drivers</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-md bg-jarvis-accent/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Shell className="w-3 h-3 text-jarvis-accent" />
              </div>
              <div className="space-y-2 text-body-sm text-jarvis-text-secondary">
                <p>Analyzing revenue data across 2,847 transactions...</p>
                <div className="bg-jarvis-sea-deep/60 rounded-xl p-4 font-mono text-micro border border-white/[0.04]">
                  <span className="text-jarvis-accent">const</span> <span className="text-blue-300">drivers</span> = [<span className="text-emerald-400">&quot;Enterprise upsell +42%&quot;</span>, ...]
                </div>
                <p>Found <span className="text-jarvis-text-primary font-medium">3 key drivers</span>. Enterprise upsell led with +42% QoQ growth.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* === MARQUEE === */}
      <section className="relative z-10 py-14 overflow-hidden border-t border-b border-white/[0.04]">
        <div className="marquee-track">
          {useCases.map((uc, i) => (
            <span key={i} className="flex-shrink-0 text-body-sm text-jarvis-text-muted whitespace-nowrap px-4 py-2 rounded-full border border-white/[0.06] bg-white/[0.02]">
              {uc}
            </span>
          ))}
        </div>
      </section>

      {/* === PRODUCTS — ClawPilot-style 3-card layout === */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-3">One platform. Three ways to use it.</p>
          <h2 className="section-heading">Pick what fits your workflow</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { title: "Web Chat", desc: "Full-featured AI chat with multi-model routing, persistent memory, and code execution. Works instantly in your browser.", icon: Globe, tag: "Live" },
            { title: "Agent API", desc: "OpenAI-compatible REST endpoint. Drop in your existing SDKs, connect to any workflow or automation pipeline.", icon: Code, tag: "Soon" },
            { title: "Team Workspace", desc: "Shared agent instances, role-based access, usage analytics, and custom subdomain for your organization.", icon: Bot, tag: "Soon" },
          ].map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="card-sea group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-jarvis-accent/10 border border-jarvis-accent/15 flex items-center justify-center group-hover:bg-jarvis-accent/15 transition-all">
                  <p.icon className="w-5 h-5 text-jarvis-accent" />
                </div>
                <span className={`text-micro px-2 py-0.5 rounded-full ${p.tag === "Live" ? "bg-jarvis-accent/15 text-jarvis-accent" : "bg-white/[0.06] text-jarvis-text-muted"}`}>
                  {p.tag}
                </span>
              </div>
              <h3 className="text-body font-semibold text-jarvis-text-primary mb-2 tracking-tight">{p.title}</h3>
              <p className="text-body-sm text-jarvis-text-secondary leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* === FEATURES === */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-3">Capabilities</p>
          <h2 className="section-heading">Everything you need.<br className="hidden sm:block" /> Nothing you don&apos;t.</h2>
          <p className="section-subheading">Production-grade AI infrastructure without the headache.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="card-feature group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4 group-hover:border-jarvis-accent/20 transition-colors duration-500">
                <f.icon className="w-5 h-5 text-jarvis-text-secondary group-hover:text-jarvis-accent transition-colors duration-500" />
              </div>
              <h3 className="text-body font-semibold text-jarvis-text-primary mb-2 tracking-tight">{f.title}</h3>
              <p className="text-body-sm text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* === COMPARISON — Donely/ClawPilot style === */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-3">Compare</p>
          <h2 className="section-heading">Deploying AI shouldn&apos;t<br /> require an engineer.</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/[0.06] p-8 bg-white/[0.02]">
            <h3 className="text-caption text-jarvis-text-muted uppercase tracking-wider mb-6">Traditional Setup</h3>
            <ul className="space-y-3">
              {["Provision a cloud server", "Install Node.js & Docker", "Clone repo, configure env", "Set up SSL & DNS", "Write systemd services", "Set up monitoring & logs", "Debug inevitable issues", "Maintain & update weekly"].map(s => (
                <li key={s} className="flex items-center gap-3 text-body-sm text-jarvis-text-muted">
                  <span className="w-1 h-1 rounded-full bg-white/20" />{s}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-white/[0.06]">
              <span className="text-body-sm text-jarvis-text-muted">Estimated: <span className="text-jarvis-text-secondary font-medium">60+ minutes</span></span>
            </div>
          </div>
          <div className="rounded-2xl border border-jarvis-accent/20 p-8 bg-gradient-to-b from-jarvis-accent/[0.05] to-transparent glow-accent">
            <h3 className="text-caption text-jarvis-accent uppercase tracking-wider mb-6">With Jarvis.md</h3>
            <ul className="space-y-3">
              {["Sign up for free", "Paste your API key (or use ours)", "Start chatting"].map(s => (
                <li key={s} className="flex items-center gap-3 text-body-sm text-jarvis-text-primary">
                  <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0" />{s}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-jarvis-accent/20">
              <span className="text-body-sm text-jarvis-accent font-semibold">Under 60 seconds</span>
            </div>
          </div>
        </div>
      </section>

      {/* === PRICING === */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-3">Pricing</p>
          <h2 className="section-heading">Simple, transparent pricing</h2>
          <p className="section-subheading">Start free. Scale when ready.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { name: "Trial", desc: "Bring your own key", price: "0", features: ["Your own API key", "All models available", "Multi-model routing", "Session memory", "Unlimited usage"], cta: "Get Started", primary: false },
            { name: "Pro", desc: "Everything included", price: "15", badge: "Popular", features: ["Everything in Free", "No API key needed", "500K tokens/month", "Persistent memory", "Webhooks & automations", "Priority support"], cta: "Upgrade to Pro", primary: true },
            { name: "Team", desc: "For growing teams", price: "39", features: ["Everything in Pro", "Up to 5 seats", "2M tokens/month", "Custom subdomain", "API access", "Priority support"], cta: "Contact Us", primary: false },
          ].map((plan) => (
            <div key={plan.name} className={plan.primary
              ? "relative rounded-2xl border border-jarvis-accent/25 p-8 bg-gradient-to-b from-jarvis-accent/[0.06] to-transparent glow-accent"
              : "rounded-2xl border border-white/[0.06] p-8 bg-white/[0.02]"
            }>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-jarvis-accent text-white text-micro font-semibold rounded-full">
                  {plan.badge}
                </div>
              )}
              <h3 className="text-body font-semibold text-jarvis-text-primary tracking-tight">{plan.name}</h3>
              <p className="text-body-sm text-jarvis-text-muted mt-1 mb-6">{plan.desc}</p>
              <div className="mb-8">
                <span className="text-display-md text-jarvis-text-primary font-bold">${plan.price}</span>
                <span className="text-body-sm text-jarvis-text-muted">/mo</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-body-sm text-jarvis-text-secondary">
                    <Check className="w-3.5 h-3.5 text-jarvis-accent flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/get-started" className={plan.primary ? "btn-primary w-full text-center block" : "btn-secondary w-full text-center block"}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* === CTA === */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-28 text-center">
        <div className="inline-flex items-center gap-2 mb-6">
          <Shell className="w-6 h-6 text-jarvis-accent animate-float" />
        </div>
        <h2 className="text-display-md text-gradient-subtle mb-4">Ready to get your claws on AI?</h2>
        <p className="text-body-lg text-jarvis-text-secondary mb-10">Deploy your first agent in under 60 seconds.</p>
        <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 px-10 py-4 text-base">
          Start for Free <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* === FOOTER === */}
      <footer className="relative z-10 border-t border-white/[0.04] py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shell className="w-3.5 h-3.5 text-jarvis-accent" />
            <span className="text-body-sm text-jarvis-text-muted">Jarvis<span className="text-jarvis-accent/60">.md</span></span>
          </div>
          <p className="text-micro text-jarvis-text-muted">&copy; {new Date().getFullYear()} Jarvis.md</p>
        </div>
      </footer>
    </div>
  );
}
