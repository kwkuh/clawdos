"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, Shield, Bot, Globe, Cpu, Code, Clock, Terminal, Lock, Layers, ChevronRight, Shell, MessageSquare, Workflow, BrainCircuit, Zap, Sparkles } from "lucide-react";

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

/* color accent by index for variety */
const accents = [
  { text: "text-[#53FCC3]", bg: "bg-[#53FCC3]/10", border: "border-[#53FCC3]/15" },
  { text: "text-[#A78BFA]", bg: "bg-[#A78BFA]/10", border: "border-[#A78BFA]/15" },
  { text: "text-[#C5F9AC]", bg: "bg-[#C5F9AC]/10", border: "border-[#C5F9AC]/15" },
  { text: "text-[#FB7185]", bg: "bg-[#FB7185]/10", border: "border-[#FB7185]/15" },
  { text: "text-[#BEF264]", bg: "bg-[#BEF264]/10", border: "border-[#BEF264]/15" },
  { text: "text-[#38BDF8]", bg: "bg-[#38BDF8]/10", border: "border-[#38BDF8]/15" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* Colorful ambient — Render-style multi-hue glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-30%] left-[5%] w-[700px] h-[700px] bg-[#53FCC3]/[0.04] rounded-full blur-[250px]" />
        <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-[#8B5CF6]/[0.04] rounded-full blur-[220px]" />
        <div className="absolute bottom-[-20%] left-[30%] w-[500px] h-[500px] bg-[#FB7185]/[0.03] rounded-full blur-[200px]" />
      </div>

      {/* ═══ GRADIENT BAR — Render's signature colorful top line ═══ */}
      <div className="gradient-bar w-full relative z-20" />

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

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 max-w-[1140px] mx-auto px-6 pt-20 sm:pt-28 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div {...fade(0)} className="mb-6">
              <div className="badge">
                <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
                Now in Beta
              </div>
            </motion.div>

            <motion.h1 {...fade(0.06)} className="text-[3rem] sm:text-[4rem] leading-[1.06] tracking-[-0.04em] font-bold mb-5">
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

          {/* Colorful blocks — Render-style geometric visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden lg:block relative"
          >
            <div className="grid grid-cols-3 gap-2.5 max-w-[400px] ml-auto">
              {[
                { gradient: "from-[#53FCC3]/20 to-[#8B5CF6]/20", label: "Routing", icon: "⚡" },
                { gradient: "from-[#8B5CF6]/20 to-[#FB7185]/20", label: "Memory", icon: "🧠" },
                { gradient: "from-[#C5F9AC]/20 to-[#53FCC3]/20", label: "Tools", icon: "🔧" },
                { gradient: "from-[#FB7185]/20 to-[#BEF264]/20", label: "Skills", icon: "✨" },
                { gradient: "from-[#BEF264]/20 to-[#53FCC3]/20", label: "Models", icon: "🤖" },
                { gradient: "from-[#53FCC3]/20 to-[#C5F9AC]/20", label: "Deploy", icon: "🚀" },
              ].map((b, i) => (
                <div key={i} className={`aspect-square rounded-xl bg-gradient-to-br ${b.gradient} border border-white/[0.04] flex flex-col items-center justify-center gap-1.5 hover:border-white/[0.1] transition-all duration-300`}>
                  <span className="text-xl">{b.icon}</span>
                  <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">{b.label}</span>
                </div>
              ))}
            </div>
            {/* Glow behind blocks */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#53FCC3]/[0.06] via-[#8B5CF6]/[0.04] to-[#FB7185]/[0.03] rounded-3xl blur-[60px] -z-10" />
          </motion.div>
        </div>
      </section>

      {/* ═══ TRUST BAR ═══ */}
      <section className="relative z-10 border-t border-white/[0.04] py-8">
        <div className="max-w-[1140px] mx-auto px-6 flex items-center justify-center gap-8 sm:gap-12 flex-wrap">
          <span className="text-[11px] uppercase tracking-[0.12em] text-white/20">Powered by</span>
          {["OpenAI", "Anthropic", "Google", "Moonshot", "Mistral"].map((p, i) => (
            <span key={p} className={`text-[13px] font-medium ${accents[i].text}/40`}>{p}</span>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="relative z-10 max-w-[1140px] mx-auto px-6 py-24">
        {/* Feature 1: Multi-Model Routing */}
        <div className="grid lg:grid-cols-2 gap-14 items-center mb-28">
          <div>
            <motion.p {...inView()} className="text-[11px] text-[#53FCC3] uppercase tracking-[0.15em] font-medium mb-3">Intelligent Routing</motion.p>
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
                  <Check className="w-3.5 h-3.5 text-[#53FCC3] flex-shrink-0 mt-0.5" />
                  <span className="text-[13px] text-jarvis-text-secondary">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>
          <motion.div {...inView(0.06)} className="rounded-xl border border-white/[0.06] bg-white/[0.015] p-5">
            <div className="space-y-2.5">
              {[
                { model: "Kimi K2.5", provider: "Moonshot", badge: "PRIMARY", cost: "$0.60", color: "text-[#53FCC3]", bg: "bg-[#53FCC3]/10" },
                { model: "GPT-5.2", provider: "OpenAI", badge: "FALLBACK", cost: "$1.75", color: "text-[#A78BFA]", bg: "bg-[#A78BFA]/8" },
                { model: "Claude Opus 4.5", provider: "Anthropic", badge: "", cost: "$5.00", color: "text-[#FB7185]", bg: "bg-[#FB7185]/8" },
              ].map((m, i) => (
                <div key={m.model} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.025] border border-white/[0.04]">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-[12px] font-mono w-4 ${accents[i].text}`}>{i + 1}</span>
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
                { icon: BrainCircuit, title: "Persistent Memory", desc: "Context preserved across sessions", color: "text-[#53FCC3]" },
                { icon: Workflow, title: "Tool Chaining", desc: "Models, tools, and skills orchestrated", color: "text-[#A78BFA]" },
                { icon: MessageSquare, title: "Multi-Channel", desc: "Web + Telegram, same thread", color: "text-[#C5F9AC]" },
                { icon: Clock, title: "Always On", desc: "Auto-restart, zero downtime", color: "text-[#FB7185]" },
              ].map((f, i) => (
                <div key={f.title} className={`flex items-center gap-3 p-3 rounded-lg border ${i === 0 ? "bg-[#53FCC3]/5 border-[#53FCC3]/10" : "bg-white/[0.02] border-white/[0.04]"}`}>
                  <f.icon className={`w-4 h-4 ${f.color}`} />
                  <div>
                    <div className="text-[13px] text-jarvis-text-primary font-medium">{f.title}</div>
                    <div className="text-[11px] text-white/25">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <div className="order-1 lg:order-2">
            <motion.p {...inView()} className="text-[11px] text-[#A78BFA] uppercase tracking-[0.15em] font-medium mb-3">Agent Runtime</motion.p>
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

        {/* Feature 3: Security — Colorful 4-grid */}
        <div className="mb-28">
          <div className="text-center mb-12">
            <motion.p {...inView()} className="text-[11px] text-[#FB7185] uppercase tracking-[0.15em] font-medium mb-3">Security</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Bring your own keys. We never see your data.</span>
            </motion.h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Lock, title: "AES-256 Encryption", desc: "Keys encrypted at rest. Never stored in plaintext.", color: "#53FCC3" },
              { icon: Shield, title: "Isolated Runtime", desc: "Hardened, non-root containers per agent.", color: "#A78BFA" },
              { icon: Layers, title: "BYOK Freedom", desc: "Use your own API keys from any provider.", color: "#C5F9AC" },
              { icon: Terminal, title: "Audit Logging", desc: "Every transaction and action fully logged.", color: "#FB7185" },
            ].map((f, i) => (
              <motion.div key={f.title} {...inView(i * 0.05)} className="card-feature group">
                <f.icon className="w-4 h-4 mb-3 transition-colors duration-300" style={{ color: `${f.color}66` }} />
                <h3 className="text-[13px] font-semibold text-jarvis-text-primary mb-1">{f.title}</h3>
                <p className="text-[12px] text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS — with colorful step numbers ═══ */}
      <section id="how-it-works" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1140px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-[#BEF264] uppercase tracking-[0.15em] font-medium mb-3">How it works</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md">
              <span className="text-gradient-subtle">From zero to deployed in 60 seconds</span>
            </motion.h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { step: "01", title: "Configure your agent", desc: "Name it, pick a personality, choose your use case. The wizard handles everything.", color: "#53FCC3" },
              { step: "02", title: "Connect your brain", desc: "Use managed AI (50 free messages) or bring your own key from any provider.", color: "#A78BFA" },
              { step: "03", title: "Start building", desc: "Your agent is live. Chat on web, Telegram, or API. Routing + memory included.", color: "#FB7185" },
            ].map((s, i) => (
              <motion.div key={s.step} {...inView(i * 0.08)}>
                <div className="text-[3rem] font-bold leading-none mb-2 tracking-tighter" style={{ color: `${s.color}15` }}>{s.step}</div>
                <h3 className="text-[15px] font-semibold text-jarvis-text-primary mb-1.5 tracking-tight">{s.title}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-[1.65]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON ═══ */}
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
                <span className="text-[13px] text-white/25">Time: <span className="text-jarvis-text-secondary font-medium">hours to days</span></span>
              </div>
            </motion.div>
            <motion.div {...inView(0.06)} className="rounded-xl border border-[#53FCC3]/15 p-7 bg-[#53FCC3]/[0.02]">
              <h3 className="text-[11px] text-[#53FCC3] uppercase tracking-wider font-medium mb-5">With Jarvis.md</h3>
              <ul className="space-y-2.5">
                {["Name your agent", "Pick a personality & use case", "Paste your API key (or use ours)", "Start chatting"].map(s => (
                  <li key={s} className="flex items-center gap-2.5 text-[13px] text-jarvis-text-primary">
                    <Check className="w-3.5 h-3.5 text-[#53FCC3] flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-[#53FCC3]/10">
                <span className="text-[13px] text-[#53FCC3] font-semibold">60 seconds. Seriously.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ PRICING — colorful badges ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1000px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-[#C5F9AC] uppercase tracking-[0.15em] font-medium mb-3">Pricing</motion.p>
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
                name: "Starter", desc: "Bring your own key", price: "9", color: "#53FCC3",
                features: ["Your own API keys", "All models & routing", "Persistent memory", "Web + Telegram", "Unlimited messages"],
                cta: "Get Started", primary: false,
              },
              {
                name: "Pro", desc: "Everything included", price: "19", badge: "Most Popular", color: "#A78BFA",
                features: ["Everything in Starter", "500K managed tokens/mo", "15% credit discount", "Agent skills & tools", "Data export", "Email support"],
                cta: "Start Pro Trial", primary: true,
              },
              {
                name: "Team", desc: "For growing teams", price: "39", color: "#FB7185",
                features: ["Everything in Pro", "Up to 5 seats", "2M managed tokens/mo", "25% credit discount", "API access", "Priority support"],
                cta: "Contact Us", primary: false,
              },
            ].map(plan => (
              <motion.div
                key={plan.name}
                {...inView(0)}
                className={plan.primary
                  ? "relative rounded-xl border p-7 bg-gradient-to-b from-[#8B5CF6]/[0.06] to-transparent"
                  : "rounded-xl border border-white/[0.06] p-7 bg-white/[0.015]"
                }
                style={plan.primary ? { borderColor: `${plan.color}25` } : {}}
              >
                {plan.badge && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 text-jarvis-bg text-[10px] font-semibold rounded-full whitespace-nowrap" style={{ background: plan.color }}>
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
                      <Check className="w-3 h-3 flex-shrink-0" style={{ color: plan.color }} />{f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/get-started"
                  className={`${plan.primary ? "btn-primary" : "btn-secondary"} w-full text-center block !text-[13px]`}
                  style={plan.primary ? { background: plan.color, color: "#050505" } : {}}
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
            <span className="text-gradient-vivid">Build faster on managed AI.</span>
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
      <div className="gradient-bar w-full relative z-10" />
      <footer className="relative z-10 py-8">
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
