"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, Shield, Bot, Globe, Cpu, Code, Clock, Terminal, Lock, Layers, ChevronRight, Shell, MessageSquare, Workflow, BrainCircuit, Zap } from "lucide-react";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.45, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* Subtle radial glow — Docker-style ambient */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-40%] left-[20%] w-[900px] h-[900px] bg-[#1E3A5F]/20 rounded-full blur-[280px]" />
        <div className="absolute bottom-[-30%] right-[10%] w-[600px] h-[600px] bg-jarvis-accent/[0.03] rounded-full blur-[220px]" />
      </div>

      {/* ═══ NAV ═══ */}
      <nav className="relative z-20 flex items-center justify-between max-w-[1140px] mx-auto px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-jarvis-accent/15 border border-jarvis-accent/20 flex items-center justify-center">
            <Shell className="w-3.5 h-3.5 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-[15px] tracking-tight text-jarvis-text-primary">
            Jarvis<span className="text-jarvis-accent">.md</span>
          </span>
        </Link>
        <div className="hidden sm:flex items-center gap-5 text-[13px]">
          <a href="#features" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">Features</a>
          <a href="#pricing" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">Pricing</a>
          <Link href="/get-started" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">Log in</Link>
          <Link href="/get-started" className="btn-primary !px-4 !py-2 flex items-center gap-1.5">
            Get Started <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <Link href="/get-started" className="sm:hidden btn-primary !px-4 !py-2 text-[13px] flex items-center gap-1.5">
          Start <ArrowRight className="w-3 h-3" />
        </Link>
      </nav>

      {/* ═══ HERO — Render-style: left-aligned, short, confident ═══ */}
      <section className="relative z-10 max-w-[1140px] mx-auto px-6 pt-20 sm:pt-28 pb-20">
        <div className="max-w-[640px]">
          <motion.div {...fade(0)} className="mb-6">
            <div className="badge">
              <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
              Now in Beta
            </div>
          </motion.div>

          <motion.h1 {...fade(0.06)} className="text-[3.25rem] sm:text-[4.25rem] leading-[1.06] tracking-[-0.04em] font-bold mb-5">
            <span className="text-gradient-subtle">Deploy AI agents</span>
            <br />
            <span className="text-gradient-subtle">from your first user</span>
            <br />
            <span className="text-gradient-primary">to your billionth.</span>
          </motion.h1>

          <motion.p {...fade(0.12)} className="text-[16px] leading-[1.7] text-jarvis-text-secondary max-w-[480px] mb-8">
            Build faster on managed AI infrastructure. Multi-model routing, persistent memory, and agent orchestration — without the DevOps.
          </motion.p>

          <motion.div {...fade(0.18)} className="flex items-center gap-3">
            <Link href="/get-started" className="btn-primary flex items-center gap-2 !px-6 !py-3 text-[14px]">
              Start Building <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a href="#how-it-works" className="btn-ghost flex items-center gap-1.5 text-[13px]">
              How it works <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>

        {/* Terminal — Docker-style clean code block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-16 rounded-xl border border-white/[0.06] overflow-hidden bg-[#0C1526] max-w-[580px]"
        >
          <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
            </div>
            <span className="text-[11px] text-white/20 font-mono">jarvis.md/chat</span>
          </div>
          <div className="p-5 space-y-3.5">
            <div className="flex justify-end">
              <div className="bg-jarvis-accent/8 border border-jarvis-accent/10 rounded-xl rounded-tr-sm px-3.5 py-2 max-w-[280px]">
                <p className="text-[13px] text-jarvis-text-primary leading-relaxed">Analyze Q4 revenue and find the top 3 growth drivers</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <div className="w-5 h-5 rounded bg-jarvis-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Shell className="w-2.5 h-2.5 text-jarvis-accent" />
              </div>
              <div className="space-y-2 text-[13px] text-jarvis-text-secondary leading-relaxed">
                <p>Analyzing 2,847 transactions...</p>
                <div className="bg-black/30 rounded-lg p-3 font-mono text-[11px] border border-white/[0.04] leading-relaxed">
                  <div><span className="text-jarvis-accent">const</span> <span className="text-blue-300">drivers</span> = [</div>
                  <div className="pl-3"><span className="text-emerald-400">&quot;Enterprise upsell +42%&quot;</span>,</div>
                  <div className="pl-3"><span className="text-emerald-400">&quot;Self-serve expansion +28%&quot;</span>,</div>
                  <div className="pl-3"><span className="text-emerald-400">&quot;Annual conversion +19%&quot;</span></div>
                  <div>];</div>
                </div>
                <p>Found <span className="text-jarvis-text-primary font-medium">3 key drivers</span>. Enterprise upsell led with +42% QoQ.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══ TRUST BAR ═══ */}
      <section className="relative z-10 border-t border-white/[0.04] py-8">
        <div className="max-w-[1140px] mx-auto px-6 flex items-center justify-center gap-8 sm:gap-12 flex-wrap">
          <span className="text-[11px] uppercase tracking-[0.12em] text-white/20">Powered by</span>
          {["OpenAI", "Anthropic", "Google", "Moonshot", "Mistral"].map(p => (
            <span key={p} className="text-[13px] font-medium text-white/[0.18]">{p}</span>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES — Docker-style alternating hero sections ═══ */}
      <section id="features" className="relative z-10 max-w-[1140px] mx-auto px-6 py-24">
        {/* Feature 1: Multi-Model Routing */}
        <div className="grid lg:grid-cols-2 gap-14 items-center mb-28">
          <div>
            <motion.p {...inView()} className="text-[11px] text-jarvis-accent uppercase tracking-[0.15em] font-medium mb-3">Intelligent Routing</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md !text-left mb-4">
              <span className="text-gradient-subtle">The right model for every task.</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary leading-[1.7] mb-6">
              Route requests across GPT, Claude, Gemini, and Kimi based on cost and capability. Set a primary and fallbacks — your agent picks the optimal path.
            </motion.p>
            <motion.div {...inView(0.12)} className="space-y-2.5">
              {[
                "Priority-based routing with automatic fallback",
                "Per-model cost tracking and margin visibility",
                "Swap providers from the admin panel — zero code changes",
              ].map(item => (
                <div key={item} className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-jarvis-accent flex-shrink-0 mt-0.5" />
                  <span className="text-[13px] text-jarvis-text-secondary">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>
          <motion.div {...inView(0.06)} className="rounded-xl border border-white/[0.06] bg-white/[0.015] p-5">
            <div className="space-y-2.5">
              {[
                { model: "Kimi K2.5", provider: "Moonshot", badge: "PRIMARY", cost: "$0.60", color: "text-emerald-400", bg: "bg-emerald-400/10" },
                { model: "GPT-5.2", provider: "OpenAI", badge: "FALLBACK", cost: "$1.75", color: "text-blue-400", bg: "bg-blue-400/8" },
                { model: "Claude Opus 4.5", provider: "Anthropic", badge: "", cost: "$5.00", color: "text-violet-400", bg: "bg-violet-400/8" },
              ].map((m, i) => (
                <div key={m.model} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.025] border border-white/[0.04]">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] text-white/20 font-mono w-4">{i + 1}</span>
                    <div>
                      <div className="text-[13px] text-jarvis-text-primary font-medium">{m.model}</div>
                      <div className="text-[11px] text-white/25">{m.provider}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {m.badge && <span className={`text-[10px] px-1.5 py-0.5 rounded ${m.bg} ${m.color}`}>{m.badge}</span>}
                    <span className="text-[11px] text-white/25 font-mono">{m.cost}/1M</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Feature 2: Agent Runtime */}
        <div className="grid lg:grid-cols-2 gap-14 items-center mb-28">
          <motion.div {...inView(0.06)} className="order-2 lg:order-1 rounded-xl border border-white/[0.06] bg-white/[0.015] p-5">
            <div className="space-y-2.5">
              {[
                { icon: BrainCircuit, title: "Persistent Memory", desc: "Context preserved across all sessions", active: true },
                { icon: Workflow, title: "Tool Chaining", desc: "Models, tools, and skills orchestrated together", active: false },
                { icon: MessageSquare, title: "Multi-Channel", desc: "Web + Telegram, same conversation thread", active: false },
                { icon: Clock, title: "Always On", desc: "Auto-restart, auto-heal, zero downtime", active: false },
              ].map(f => (
                <div key={f.title} className={`flex items-center gap-3 p-3 rounded-lg border ${f.active ? "bg-jarvis-accent/5 border-jarvis-accent/10" : "bg-white/[0.02] border-white/[0.04]"}`}>
                  <f.icon className={`w-4 h-4 ${f.active ? "text-jarvis-accent" : "text-white/25"}`} />
                  <div>
                    <div className="text-[13px] text-jarvis-text-primary font-medium">{f.title}</div>
                    <div className="text-[11px] text-white/25">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <div className="order-1 lg:order-2">
            <motion.p {...inView()} className="text-[11px] text-jarvis-accent uppercase tracking-[0.15em] font-medium mb-3">Agent Runtime</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md !text-left mb-4">
              <span className="text-gradient-subtle">Your full agentic stack. No assembly required.</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary leading-[1.7] mb-6">
              Chain models, tools, and skills into agents that think, remember, and act. Connect via web, Telegram, or API — one conversation, everywhere.
            </motion.p>
            <motion.div {...inView(0.12)}>
              <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 text-[13px]">
                Deploy Your Agent <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Feature 3: Security — Docker "pillars" style */}
        <div className="mb-28">
          <div className="text-center mb-12">
            <motion.p {...inView()} className="text-[11px] text-jarvis-accent uppercase tracking-[0.15em] font-medium mb-3">Security</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Bring your own keys. We never see your data.</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary max-w-lg mx-auto">
              AES-256 encrypted API keys. Non-root containers. Isolated runtime.
            </motion.p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Lock, title: "AES-256 Encryption", desc: "Keys encrypted at rest. Never stored in plaintext." },
              { icon: Shield, title: "Isolated Runtime", desc: "Each agent runs in hardened, non-root containers." },
              { icon: Layers, title: "BYOK Freedom", desc: "Use your own API keys from any supported provider." },
              { icon: Terminal, title: "Audit Logging", desc: "Every transaction and action fully logged." },
            ].map((f, i) => (
              <motion.div key={f.title} {...inView(i * 0.05)} className="card-feature">
                <f.icon className="w-4 h-4 text-white/25 mb-3" />
                <h3 className="text-[13px] font-semibold text-jarvis-text-primary mb-1">{f.title}</h3>
                <p className="text-[12px] text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS — Render "numbered steps" style ═══ */}
      <section id="how-it-works" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1140px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-jarvis-accent uppercase tracking-[0.15em] font-medium mb-3">How it works</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md">
              <span className="text-gradient-subtle">From zero to deployed in 60 seconds</span>
            </motion.h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { step: "01", title: "Configure your agent", desc: "Name it, pick a personality, choose your use case. The wizard handles everything — no YAML, no config files." },
              { step: "02", title: "Connect your brain", desc: "Use our managed AI (50 free messages) or bring your own API key from OpenAI, Anthropic, Google, or any compatible provider." },
              { step: "03", title: "Start building", desc: "Your agent is live. Chat on the web, connect Telegram, or hit the API. Multi-model routing and persistent memory included." },
            ].map((s, i) => (
              <motion.div key={s.step} {...inView(i * 0.08)}>
                <div className="text-[3rem] font-bold text-white/[0.04] leading-none mb-2 tracking-tighter">{s.step}</div>
                <h3 className="text-[15px] font-semibold text-jarvis-text-primary mb-1.5 tracking-tight">{s.title}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-[1.65]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON — Docker side-by-side ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[900px] mx-auto px-6 py-24">
          <motion.h2 {...inView()} className="text-display-md text-center mb-14">
            <span className="text-gradient-subtle">Deploying AI shouldn&apos;t require an engineer.</span>
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-5">
            <motion.div {...inView()} className="rounded-xl border border-white/[0.06] p-7 bg-white/[0.015]">
              <h3 className="text-[11px] text-white/30 uppercase tracking-wider font-medium mb-5">The old way</h3>
              <ul className="space-y-2.5">
                {["Provision cloud infrastructure", "Install runtimes & dependencies", "Configure environment variables", "Set up SSL, DNS, firewalls", "Write deployment scripts", "Integrate multiple LLM APIs", "Build monitoring & alerting", "Maintain weekly updates"].map(s => (
                  <li key={s} className="flex items-center gap-2.5 text-[13px] text-white/25">
                    <span className="w-1 h-1 rounded-full bg-white/15 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-white/[0.04]">
                <span className="text-[13px] text-white/25">Time to deploy: <span className="text-jarvis-text-secondary font-medium">hours to days</span></span>
              </div>
            </motion.div>
            <motion.div {...inView(0.06)} className="rounded-xl border border-jarvis-accent/15 p-7 bg-jarvis-accent/[0.03]">
              <h3 className="text-[11px] text-jarvis-accent uppercase tracking-wider font-medium mb-5">With Jarvis.md</h3>
              <ul className="space-y-2.5">
                {["Name your agent", "Pick a personality & use case", "Paste your API key (or use ours)", "Start chatting"].map(s => (
                  <li key={s} className="flex items-center gap-2.5 text-[13px] text-jarvis-text-primary">
                    <Check className="w-3.5 h-3.5 text-jarvis-accent flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-jarvis-accent/10">
                <span className="text-[13px] text-jarvis-accent font-semibold">60 seconds. Seriously.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1000px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-jarvis-accent uppercase tracking-[0.15em] font-medium mb-3">Pricing</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Simple, transparent pricing</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary">
              50 free messages to start. No credit card required.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                name: "Starter", desc: "Bring your own key", price: "9",
                features: ["Your own API keys", "All models & routing", "Persistent memory", "Web + Telegram", "Unlimited messages"],
                cta: "Get Started", primary: false,
              },
              {
                name: "Pro", desc: "Everything included", price: "19", badge: "Most Popular",
                features: ["Everything in Starter", "500K managed tokens/mo", "15% credit discount", "Agent skills & tools", "Data export", "Email support"],
                cta: "Start Pro Trial", primary: true,
              },
              {
                name: "Team", desc: "For growing teams", price: "39",
                features: ["Everything in Pro", "Up to 5 seats", "2M managed tokens/mo", "25% credit discount", "API access", "Priority support"],
                cta: "Contact Us", primary: false,
              },
            ].map(plan => (
              <motion.div
                key={plan.name}
                {...inView(0)}
                className={plan.primary
                  ? "relative rounded-xl border border-jarvis-accent/20 p-7 bg-jarvis-accent/[0.03]"
                  : "rounded-xl border border-white/[0.06] p-7 bg-white/[0.015]"
                }
              >
                {plan.badge && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-jarvis-accent text-white text-[10px] font-semibold rounded-full whitespace-nowrap">
                    {plan.badge}
                  </div>
                )}
                <h3 className="text-[15px] font-semibold text-jarvis-text-primary tracking-tight">{plan.name}</h3>
                <p className="text-[12px] text-white/30 mt-0.5 mb-5">{plan.desc}</p>
                <div className="mb-6">
                  <span className="text-[2.5rem] text-jarvis-text-primary font-bold tracking-tight">${plan.price}</span>
                  <span className="text-[13px] text-white/30">/mo</span>
                </div>
                <ul className="space-y-2 mb-7">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-[13px] text-jarvis-text-secondary">
                      <Check className="w-3 h-3 text-jarvis-accent flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/get-started"
                  className={`${plan.primary ? "btn-primary" : "btn-secondary"} w-full text-center block !text-[13px]`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[600px] mx-auto px-6 py-24 text-center">
          <motion.h2 {...inView()} className="text-display-md mb-3">
            <span className="text-gradient-subtle">Build faster on managed AI infrastructure.</span>
          </motion.h2>
          <motion.p {...inView(0.04)} className="text-[15px] text-jarvis-text-secondary mb-8">
            Deploy your first agent in under 60 seconds.
          </motion.p>
          <motion.div {...inView(0.08)}>
            <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 !px-8 !py-3 text-[14px]">
              Start Building — Free <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04] py-8">
        <div className="max-w-[1140px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Shell className="w-3 h-3 text-jarvis-accent" />
            <span className="text-[13px] text-white/25">Jarvis<span className="text-jarvis-accent/50">.md</span></span>
          </div>
          <div className="flex items-center gap-5 text-[11px] text-white/20">
            <a href="#features" className="hover:text-white/40 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white/40 transition-colors">Pricing</a>
            <Link href="/get-started" className="hover:text-white/40 transition-colors">Get Started</Link>
          </div>
          <p className="text-[11px] text-white/15">&copy; {new Date().getFullYear()} Jarvis.md</p>
        </div>
      </footer>
    </div>
  );
}
