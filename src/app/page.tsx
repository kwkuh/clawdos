"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, Zap, Shield, Bot, Globe, Cpu, Code, Clock, Terminal, Layers, Lock, ChevronRight, Shell, MessageSquare, Workflow, BrainCircuit } from "lucide-react";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg noise overflow-hidden">
      {/* Ambient glow — muted, Render-style */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-30%] left-[10%] w-[800px] h-[800px] bg-jarvis-sea/25 rounded-full blur-[250px]" />
        <div className="absolute bottom-[-20%] right-[-5%] w-[600px] h-[600px] bg-jarvis-accent/[0.03] rounded-full blur-[200px]" />
      </div>

      {/* ═══════════ NAV ═══════════ */}
      <nav className="relative z-20 flex items-center justify-between max-w-[1200px] mx-auto px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-jarvis-accent/12 border border-jarvis-accent/20 flex items-center justify-center">
            <Shell className="w-4 h-4 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-[17px] tracking-tight text-jarvis-text-primary">
            Jarvis<span className="text-jarvis-accent">.md</span>
          </span>
        </Link>
        <div className="hidden sm:flex items-center gap-6 text-body-sm text-jarvis-text-secondary">
          <a href="#features" className="hover:text-jarvis-text-primary transition-colors">Features</a>
          <a href="#pricing" className="hover:text-jarvis-text-primary transition-colors">Pricing</a>
          <Link href="/get-started" className="hover:text-jarvis-text-primary transition-colors">Log in</Link>
          <Link href="/get-started" className="btn-primary flex items-center gap-1.5 !px-4 !py-2 text-body-sm">
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <Link href="/get-started" className="sm:hidden btn-primary flex items-center gap-1.5 !px-4 !py-2 text-body-sm">
          Get Started <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </nav>

      {/* ═══════════ HERO — Render-style: short, confident, no fluff ═══════════ */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-6 pt-24 sm:pt-32 pb-20">
        <div className="max-w-3xl">
          <motion.div {...fade(0)}>
            <div className="badge mb-6">
              <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
              Now in Beta
            </div>
          </motion.div>

          <motion.h1 {...fade(0.08)} className="text-display-xl sm:text-[4.75rem] leading-[1.04] tracking-[-0.035em] font-bold mb-6">
            <span className="text-gradient-subtle">Deploy AI agents</span>
            <br />
            <span className="text-gradient-subtle">from your first user</span>
            <br />
            <span className="text-gradient-primary">to your billionth.</span>
          </motion.h1>

          <motion.p {...fade(0.16)} className="text-body-lg text-jarvis-text-secondary max-w-[520px] leading-relaxed mb-10">
            Build faster on managed AI infrastructure. Multi-model routing,
            persistent memory, and agent orchestration — without the DevOps.
          </motion.p>

          <motion.div {...fade(0.24)} className="flex items-center gap-3 flex-wrap">
            <Link href="/get-started" className="btn-primary flex items-center gap-2 px-7 py-3.5 text-[15px]">
              Start Building <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#how-it-works" className="btn-ghost flex items-center gap-1.5 text-body-sm">
              See how it works <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>

        {/* Terminal preview — Docker-style code block */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-20 rounded-2xl border border-white/[0.06] overflow-hidden bg-[#0A0E0E] max-w-2xl"
        >
          <div className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
            </div>
            <span className="text-micro text-jarvis-text-muted font-mono">jarvis.md/chat</span>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex justify-end">
              <div className="bg-jarvis-accent/8 border border-jarvis-accent/12 rounded-2xl rounded-tr-md px-4 py-2.5 max-w-[300px]">
                <p className="text-body-sm text-jarvis-text-primary">Analyze Q4 revenue and find the top 3 growth drivers</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-md bg-jarvis-accent/12 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Shell className="w-3 h-3 text-jarvis-accent" />
              </div>
              <div className="space-y-2.5 text-body-sm text-jarvis-text-secondary">
                <p>Analyzing 2,847 transactions across 4 segments...</p>
                <div className="bg-black/40 rounded-xl p-4 font-mono text-micro border border-white/[0.04]">
                  <div><span className="text-jarvis-accent">const</span> <span className="text-blue-300">drivers</span> = [</div>
                  <div className="pl-4"><span className="text-emerald-400">&quot;Enterprise upsell +42%&quot;</span>,</div>
                  <div className="pl-4"><span className="text-emerald-400">&quot;Self-serve expansion +28%&quot;</span>,</div>
                  <div className="pl-4"><span className="text-emerald-400">&quot;Annual conversion +19%&quot;</span></div>
                  <div>];</div>
                </div>
                <p>Found <span className="text-jarvis-text-primary font-medium">3 key drivers</span>. Enterprise upsell led with +42% QoQ growth, driven by 6 accounts upgrading to Team tier.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══════════ LOGO / TRUST BAR — Docker-style social proof ═══════════ */}
      <section className="relative z-10 border-t border-b border-white/[0.04] py-10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-center justify-center gap-8 sm:gap-14 flex-wrap text-jarvis-text-muted">
            <span className="text-micro uppercase tracking-widest">Powered by</span>
            <span className="text-body-sm font-medium text-jarvis-text-secondary/60">OpenAI</span>
            <span className="text-body-sm font-medium text-jarvis-text-secondary/60">Anthropic</span>
            <span className="text-body-sm font-medium text-jarvis-text-secondary/60">Google</span>
            <span className="text-body-sm font-medium text-jarvis-text-secondary/60">Moonshot</span>
            <span className="text-body-sm font-medium text-jarvis-text-secondary/60">Mistral</span>
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 1 — Multi-Model Routing (Docker "feature hero" style) ═══════════ */}
      <section id="features" className="relative z-10 max-w-[1200px] mx-auto px-6 py-28">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.p {...inView()} className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-4">Intelligent Routing</motion.p>
            <motion.h2 {...inView(0.05)} className="text-display-md text-gradient-subtle mb-5 !text-left">
              The right model for every task. Automatically.
            </motion.h2>
            <motion.p {...inView(0.1)} className="text-body-lg text-jarvis-text-secondary leading-relaxed mb-8">
              Route requests across GPT, Claude, Gemini, and Kimi based on task complexity, cost, and capability. Set a primary model and fallbacks — your agent picks the best path.
            </motion.p>
            <motion.div {...inView(0.15)} className="space-y-3">
              {[
                "Priority-based routing chain with automatic fallback",
                "Per-model cost tracking with real-time margin visibility",
                "Swap providers from the admin panel — zero code changes",
              ].map(item => (
                <div key={item} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0 mt-0.5" />
                  <span className="text-body-sm text-jarvis-text-secondary">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Routing visualization */}
          <motion.div {...inView(0.1)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <div className="space-y-3">
              {[
                { model: "Kimi K2.5", provider: "Moonshot", badge: "PRIMARY", cost: "$0.60/1M", color: "text-emerald-400", bg: "bg-emerald-400/10" },
                { model: "GPT-5.2", provider: "OpenAI", badge: "FALLBACK", cost: "$1.75/1M", color: "text-blue-400", bg: "bg-blue-400/10" },
                { model: "Claude Opus 4.5", provider: "Anthropic", badge: "", cost: "$5.00/1M", color: "text-violet-400", bg: "bg-violet-400/10" },
              ].map((m, i) => (
                <div key={m.model} className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <div className="flex items-center gap-3">
                    <div className="text-body-sm text-jarvis-text-muted font-mono w-5 text-center">{i + 1}</div>
                    <div>
                      <div className="text-body-sm text-jarvis-text-primary font-medium">{m.model}</div>
                      <div className="text-micro text-jarvis-text-muted">{m.provider}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {m.badge && (
                      <span className={`text-micro px-2 py-0.5 rounded-full ${m.bg} ${m.color}`}>{m.badge}</span>
                    )}
                    <span className="text-micro text-jarvis-text-muted font-mono">{m.cost}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ SECTION 2 — Agent Orchestration ═══════════ */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-6 py-28 border-t border-white/[0.04]">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div {...inView(0.1)} className="order-2 lg:order-1 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-jarvis-accent/5 border border-jarvis-accent/10">
                <BrainCircuit className="w-5 h-5 text-jarvis-accent" />
                <div>
                  <div className="text-body-sm text-jarvis-text-primary font-medium">Persistent Memory</div>
                  <div className="text-micro text-jarvis-text-muted">Context preserved across all sessions</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                <Workflow className="w-5 h-5 text-jarvis-text-secondary" />
                <div>
                  <div className="text-body-sm text-jarvis-text-primary font-medium">Tool Chaining</div>
                  <div className="text-micro text-jarvis-text-muted">Models, tools, and skills orchestrated together</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                <MessageSquare className="w-5 h-5 text-jarvis-text-secondary" />
                <div>
                  <div className="text-body-sm text-jarvis-text-primary font-medium">Multi-Channel</div>
                  <div className="text-micro text-jarvis-text-muted">Web + Telegram, same conversation thread</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                <Clock className="w-5 h-5 text-jarvis-text-secondary" />
                <div>
                  <div className="text-body-sm text-jarvis-text-primary font-medium">Always On</div>
                  <div className="text-micro text-jarvis-text-muted">Auto-restart, auto-heal, zero downtime</div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="order-1 lg:order-2">
            <motion.p {...inView()} className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-4">Agent Runtime</motion.p>
            <motion.h2 {...inView(0.05)} className="text-display-md text-gradient-subtle mb-5 !text-left">
              Your full agentic stack. No assembly required.
            </motion.h2>
            <motion.p {...inView(0.1)} className="text-body-lg text-jarvis-text-secondary leading-relaxed mb-8">
              Chain models, tools, and skills into agents that think, remember, and act. Persistent memory across sessions. Connect via web, Telegram, or API — one conversation, everywhere.
            </motion.p>
            <motion.div {...inView(0.15)}>
              <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 text-body-sm">
                Deploy Your Agent <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 3 — Security & BYOK (Docker "trust" style) ═══════════ */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-6 py-28 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <motion.p {...inView()} className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-4">Security</motion.p>
          <motion.h2 {...inView(0.05)} className="text-display-md text-gradient-subtle mb-4">
            Bring your own keys.<br />We never see your data.
          </motion.h2>
          <motion.p {...inView(0.1)} className="text-body-lg text-jarvis-text-secondary max-w-xl mx-auto">
            AES-256 encrypted API keys. Non-root containers. Isolated runtime. Your keys, your models, your data.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Lock, title: "AES-256 Encryption", desc: "API keys encrypted at rest. Never stored in plaintext." },
            { icon: Shield, title: "Isolated Runtime", desc: "Each agent runs in hardened, non-root containers." },
            { icon: Layers, title: "BYOK Freedom", desc: "Use your own API keys from any supported provider." },
            { icon: Terminal, title: "Audit Logging", desc: "Every credit transaction and action fully logged." },
          ].map((f, i) => (
            <motion.div key={f.title} {...inView(i * 0.06)} className="card-feature">
              <f.icon className="w-5 h-5 text-jarvis-text-secondary mb-4 group-hover:text-jarvis-accent transition-colors" />
              <h3 className="text-body-sm font-semibold text-jarvis-text-primary mb-1.5">{f.title}</h3>
              <p className="text-micro text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS — Render "3 steps" style ═══════════ */}
      <section id="how-it-works" className="relative z-10 max-w-[1200px] mx-auto px-6 py-28 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <motion.p {...inView()} className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-4">How it works</motion.p>
          <motion.h2 {...inView(0.05)} className="text-display-md text-gradient-subtle">
            From zero to deployed in 60 seconds
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Configure your agent", desc: "Name it, pick a personality, choose your use case. The wizard handles everything — no YAML, no config files." },
            { step: "02", title: "Connect your brain", desc: "Use our managed AI (50 free messages) or bring your own API key from OpenAI, Anthropic, Google, or any OpenAI-compatible provider." },
            { step: "03", title: "Start building", desc: "Your agent is live. Chat on the web, connect Telegram, or hit the API. Multi-model routing and persistent memory included." },
          ].map((s, i) => (
            <motion.div key={s.step} {...inView(i * 0.1)} className="relative">
              <div className="text-[4rem] font-bold text-white/[0.03] leading-none mb-3 tracking-tighter">{s.step}</div>
              <h3 className="text-body font-semibold text-jarvis-text-primary mb-2 tracking-tight">{s.title}</h3>
              <p className="text-body-sm text-jarvis-text-secondary leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ COMPARISON — Docker-style side-by-side ═══════════ */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-28 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <motion.h2 {...inView()} className="text-display-md text-gradient-subtle">
            Deploying AI shouldn&apos;t require an engineer.
          </motion.h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div {...inView()} className="rounded-2xl border border-white/[0.06] p-8 bg-white/[0.02]">
            <h3 className="text-caption text-jarvis-text-muted uppercase tracking-wider mb-6">The old way</h3>
            <ul className="space-y-3">
              {["Provision cloud infrastructure", "Install runtimes & dependencies", "Configure environment variables", "Set up SSL, DNS, and firewalls", "Write deployment scripts", "Integrate multiple LLM APIs", "Build monitoring & alerting", "Maintain weekly updates"].map(s => (
                <li key={s} className="flex items-center gap-3 text-body-sm text-jarvis-text-muted">
                  <span className="w-1 h-1 rounded-full bg-white/20 flex-shrink-0" />{s}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-white/[0.06]">
              <span className="text-body-sm text-jarvis-text-muted">Time to deploy: <span className="text-jarvis-text-secondary font-medium">hours to days</span></span>
            </div>
          </motion.div>

          <motion.div {...inView(0.08)} className="rounded-2xl border border-jarvis-accent/20 p-8 bg-gradient-to-b from-jarvis-accent/[0.04] to-transparent">
            <h3 className="text-caption text-jarvis-accent uppercase tracking-wider mb-6">With Jarvis.md</h3>
            <ul className="space-y-3">
              {["Name your agent", "Pick a personality & use case", "Paste your API key (or use ours)", "Start chatting"].map(s => (
                <li key={s} className="flex items-center gap-3 text-body-sm text-jarvis-text-primary">
                  <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0" />{s}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-jarvis-accent/15">
              <span className="text-body-sm text-jarvis-accent font-semibold">60 seconds. Seriously.</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ PRICING — Render-style clean tiers ═══════════ */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-6 py-28 border-t border-white/[0.04]">
        <div className="text-center mb-16">
          <motion.p {...inView()} className="text-micro text-jarvis-accent uppercase tracking-[0.15em] mb-4">Pricing</motion.p>
          <motion.h2 {...inView(0.05)} className="text-display-md text-gradient-subtle mb-4">
            Simple, transparent pricing
          </motion.h2>
          <motion.p {...inView(0.1)} className="text-body-lg text-jarvis-text-secondary">
            50 free messages to start. No credit card required.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              name: "Starter",
              desc: "Bring your own key",
              price: "9",
              features: ["Your own API keys", "All models & routing", "Persistent memory", "Web + Telegram", "Unlimited messages"],
              cta: "Get Started",
              primary: false,
            },
            {
              name: "Pro",
              desc: "Everything included",
              price: "19",
              badge: "Most Popular",
              features: ["Everything in Starter", "500K managed tokens/mo", "15% credit discount", "Agent skills & tools", "Data export", "Email support"],
              cta: "Start Pro Trial",
              primary: true,
            },
            {
              name: "Team",
              desc: "For growing teams",
              price: "39",
              features: ["Everything in Pro", "Up to 5 seats", "2M managed tokens/mo", "25% credit discount", "API access", "Priority support"],
              cta: "Contact Us",
              primary: false,
            },
          ].map(plan => (
            <motion.div
              key={plan.name}
              {...inView(0)}
              className={plan.primary
                ? "relative rounded-2xl border border-jarvis-accent/20 p-8 bg-gradient-to-b from-jarvis-accent/[0.05] to-transparent"
                : "rounded-2xl border border-white/[0.06] p-8 bg-white/[0.02]"
              }
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-jarvis-accent text-white text-micro font-semibold rounded-full whitespace-nowrap">
                  {plan.badge}
                </div>
              )}
              <h3 className="text-body font-semibold text-jarvis-text-primary tracking-tight">{plan.name}</h3>
              <p className="text-body-sm text-jarvis-text-muted mt-1 mb-6">{plan.desc}</p>
              <div className="mb-8">
                <span className="text-display-md text-jarvis-text-primary font-bold">${plan.price}</span>
                <span className="text-body-sm text-jarvis-text-muted">/mo</span>
              </div>
              <ul className="space-y-2.5 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-body-sm text-jarvis-text-secondary">
                    <Check className="w-3.5 h-3.5 text-jarvis-accent flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link
                href="/get-started"
                className={plan.primary ? "btn-primary w-full text-center block" : "btn-secondary w-full text-center block"}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ FINAL CTA — Render-style minimal close ═══════════ */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-28 text-center border-t border-white/[0.04]">
        <motion.h2 {...inView()} className="text-display-md text-gradient-subtle mb-4">
          Build faster on managed AI infrastructure.
        </motion.h2>
        <motion.p {...inView(0.05)} className="text-body-lg text-jarvis-text-secondary mb-10">
          Deploy your first agent in under 60 seconds. Scale from there.
        </motion.p>
        <motion.div {...inView(0.1)}>
          <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 px-10 py-4 text-[15px]">
            Start Building — Free <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="relative z-10 border-t border-white/[0.04] py-10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shell className="w-3.5 h-3.5 text-jarvis-accent" />
              <span className="text-body-sm text-jarvis-text-muted">
                Jarvis<span className="text-jarvis-accent/60">.md</span>
              </span>
            </div>
            <div className="flex items-center gap-6 text-micro text-jarvis-text-muted">
              <a href="#features" className="hover:text-jarvis-text-secondary transition-colors">Features</a>
              <a href="#pricing" className="hover:text-jarvis-text-secondary transition-colors">Pricing</a>
              <Link href="/get-started" className="hover:text-jarvis-text-secondary transition-colors">Get Started</Link>
            </div>
            <p className="text-micro text-jarvis-text-muted">&copy; {new Date().getFullYear()} Jarvis.md</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
