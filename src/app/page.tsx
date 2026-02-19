"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, Shield, Globe, Cpu, Clock, ChevronRight, Shell, MessageSquare, Zap, Sparkles, Star, Mail, Calendar, Search, FileText, Brain, Bot, Users, CreditCard } from "lucide-react";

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

const useCases = [
  "Read & summarize emails", "Draft replies for you", "Schedule your meetings",
  "Translate messages", "Summarize long documents", "Remind you of deadlines",
  "Plan your week", "Research competitors", "Track your expenses",
  "Write social media posts", "Generate reports", "Answer customer questions",
  "Find best prices online", "Create presentations", "Take meeting notes",
  "Read & summarize emails", "Draft replies for you", "Schedule your meetings",
  "Translate messages", "Summarize long documents", "Remind you of deadlines",
  "Plan your week", "Research competitors", "Track your expenses",
  "Write social media posts", "Generate reports", "Answer customer questions",
  "Find best prices online", "Create presentations", "Take meeting notes",
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* Multi-color ambient — Render-style */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-30%] left-[5%] w-[700px] h-[700px] bg-[#53FCC3]/[0.04] rounded-full blur-[250px]" />
        <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-[#8B5CF6]/[0.04] rounded-full blur-[220px]" />
        <div className="absolute bottom-[-20%] left-[30%] w-[500px] h-[500px] bg-[#FB7185]/[0.03] rounded-full blur-[200px]" />
      </div>

      {/* Rainbow top bar */}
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
          <a href="#what-it-does" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">What it does</a>
          <a href="#how-it-works" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">How it works</a>
          <a href="#pricing" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">Pricing</a>
          <Link href="/get-started" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors">Log in</Link>
          <Link href="/get-started" className="btn-primary !px-4 !py-2 flex items-center gap-1.5">
            Try Free <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <Link href="/get-started" className="sm:hidden btn-primary !px-4 !py-2 text-[13px]">
          Try Free
        </Link>
      </nav>

      {/* ═══ HERO — Donely × OpenClaw.ai style: emotional + action-focused ═══ */}
      <section className="relative z-10 max-w-[1140px] mx-auto px-6 pt-20 sm:pt-28 pb-16">
        <div className="max-w-[680px] mx-auto text-center">
          <motion.div {...fade(0)} className="mb-6">
            <div className="badge">
              <Sparkles className="w-3 h-3" />
              50 free messages — no credit card needed
            </div>
          </motion.div>

          <motion.h1 {...fade(0.06)} className="text-[2.75rem] sm:text-[4rem] leading-[1.06] tracking-[-0.04em] font-bold mb-5">
            <span className="text-gradient-subtle">An AI assistant that</span>
            <br />
            <span className="text-gradient-vivid">actually does things.</span>
          </motion.h1>

          <motion.p {...fade(0.12)} className="text-[16px] sm:text-[17px] leading-[1.7] text-jarvis-text-secondary max-w-[520px] mx-auto mb-8">
            Message it like a coworker. It reads your emails, drafts replies, schedules meetings, does research, and remembers everything. Online 24/7. No setup needed.
          </motion.p>

          <motion.div {...fade(0.18)} className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/get-started" className="btn-primary flex items-center gap-2 !px-7 !py-3 text-[14px]">
              Get Your AI Assistant <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a href="#what-it-does" className="btn-ghost flex items-center gap-1.5 text-[13px]">
              See what it can do <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        </div>

        {/* Chat demo — real conversation feel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-16 rounded-xl border border-white/[0.06] overflow-hidden bg-[#0A0A10] max-w-[540px] mx-auto"
        >
          <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
              <div className="w-2 h-2 rounded-full bg-white/[0.07]" />
            </div>
            <span className="text-[11px] text-white/20 font-mono">jarvis.md</span>
          </div>
          <div className="p-5 space-y-3.5">
            <div className="flex justify-end">
              <div className="bg-[#53FCC3]/8 border border-[#53FCC3]/10 rounded-xl rounded-tr-sm px-3.5 py-2 max-w-[300px]">
                <p className="text-[13px] text-jarvis-text-primary">Clear my inbox and draft replies to anything urgent</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <div className="w-5 h-5 rounded bg-[#53FCC3]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Shell className="w-2.5 h-2.5 text-[#53FCC3]" />
              </div>
              <div className="space-y-2 text-[13px] text-jarvis-text-secondary">
                <p>Found <span className="text-jarvis-text-primary font-medium">23 new emails</span>. 4 are urgent.</p>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185]" />
                    <span className="text-jarvis-text-primary">Sarah — contract review deadline tomorrow</span>
                  </div>
                  <div className="flex items-center gap-2 text-[12px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185]" />
                    <span className="text-jarvis-text-primary">Client — payment confirmation needed</span>
                  </div>
                </div>
                <p>I&apos;ve drafted replies to both. Ready for you to review and send. The other 19 emails are sorted and labeled.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══ USE CASE MARQUEE — SimpleClaw-style scrolling capabilities ═══ */}
      <section className="relative z-10 border-t border-white/[0.04] py-8 overflow-hidden">
        <div className="marquee-track">
          {useCases.map((uc, i) => (
            <span key={i} className="flex-shrink-0 text-[12px] text-white/25 whitespace-nowrap px-3.5 py-1.5 rounded-full border border-white/[0.04] bg-white/[0.015]">
              {uc}
            </span>
          ))}
        </div>
      </section>

      {/* ═══ WHAT IT DOES — OpenClaw.ai-inspired action-first framing ═══ */}
      <section id="what-it-does" className="relative z-10 max-w-[1140px] mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <motion.p {...inView()} className="text-[11px] text-[#53FCC3] uppercase tracking-[0.15em] font-medium mb-3">What it does</motion.p>
          <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
            <span className="text-gradient-subtle">Tell it what you need in plain English.</span>
          </motion.h2>
          <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary max-w-lg mx-auto">
            No buttons to learn. No apps to install. Just type what you want done — like texting a really smart assistant.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { icon: Mail, title: "Handles your email", desc: "Reads, sorts, and summarizes your inbox. Drafts replies in your tone. Flags what's urgent.", color: "#53FCC3" },
            { icon: Calendar, title: "Manages your schedule", desc: "Books meetings, avoids conflicts, sends reminders. Syncs across time zones automatically.", color: "#A78BFA" },
            { icon: Search, title: "Does your research", desc: "Finds information, compares options, summarizes articles. Saves you hours of Googling.", color: "#C5F9AC" },
            { icon: FileText, title: "Writes your content", desc: "Social posts, reports, proposals, emails. Writes in your voice, not robot-speak.", color: "#FB7185" },
            { icon: Brain, title: "Remembers everything", desc: "Knows your preferences, your contacts, your projects. Never ask it the same thing twice.", color: "#BEF264" },
            { icon: MessageSquare, title: "Works where you are", desc: "Chat on the web or connect Telegram. One conversation that follows you everywhere.", color: "#38BDF8" },
          ].map((f, i) => (
            <motion.div key={f.title} {...inView(i * 0.05)} className="card-feature group p-5">
              <f.icon className="w-4.5 h-4.5 mb-3 transition-colors duration-300" style={{ color: `${f.color}99` }} />
              <h3 className="text-[14px] font-semibold text-jarvis-text-primary mb-1">{f.title}</h3>
              <p className="text-[12.5px] text-jarvis-text-secondary leading-[1.65]">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.p {...inView(0.2)} className="text-center mt-8 text-[13px] text-jarvis-text-secondary italic">
          And hundreds more — you can teach it new tasks just by asking.
        </motion.p>
      </section>

      {/* ═══ SOCIAL PROOF — OpenClaw.ai-style testimonial-like hooks ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1140px] mx-auto px-6 py-20">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { quote: "It's like having a full-time assistant for the price of a Netflix subscription.", color: "#53FCC3" },
              { quote: "I just message it what I need. No menus, no buttons, no learning curve.", color: "#A78BFA" },
              { quote: "My AI runs 24/7. It answers clients while I sleep.", color: "#FB7185" },
            ].map((t, i) => (
              <motion.div key={i} {...inView(i * 0.06)} className="rounded-xl border border-white/[0.06] p-5 bg-white/[0.015]">
                <Star className="w-4 h-4 mb-3" style={{ color: t.color }} />
                <p className="text-[13.5px] text-jarvis-text-primary leading-[1.65] italic">&ldquo;{t.quote}&rdquo;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS — Donely/ClawHosters "Three Steps. That's It." ═══ */}
      <section id="how-it-works" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1140px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-[#A78BFA] uppercase tracking-[0.15em] font-medium mb-3">How it works</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Three steps. That&apos;s it.</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary">
              No servers. No coding. No technical knowledge needed.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-[900px] mx-auto">
            {[
              { step: "1", title: "Name your assistant", desc: "Pick a name, choose its personality. Friendly, professional, creative — you decide how it talks.", color: "#53FCC3", icon: Bot },
              { step: "2", title: "Connect your channels", desc: "Chat on the web right away, or connect Telegram for on-the-go access. One tap, no setup.", color: "#A78BFA", icon: MessageSquare },
              { step: "3", title: "Start chatting", desc: "Just type what you need. Your assistant is live, remembers your conversations, and works 24/7.", color: "#FB7185", icon: Zap },
            ].map((s, i) => (
              <motion.div key={s.step} {...inView(i * 0.08)} className="text-center">
                <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                  <s.icon className="w-5 h-5" style={{ color: s.color }} />
                </div>
                <h3 className="text-[15px] font-semibold text-jarvis-text-primary mb-1.5">{s.title}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-[1.65]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON — ClawHosters-style "Skip the pain" ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[900px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.h2 {...inView()} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Why make it hard when it doesn&apos;t have to be?</span>
            </motion.h2>
            <motion.p {...inView(0.04)} className="text-[15px] text-jarvis-text-secondary">
              Other AI tools need servers, coding, and hours of setup. We handle all of it.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <motion.div {...inView()} className="rounded-xl border border-white/[0.06] p-7 bg-white/[0.015]">
              <h3 className="text-[11px] text-white/30 uppercase tracking-wider font-medium mb-5">Setting up AI yourself</h3>
              <ul className="space-y-2.5">
                {["Rent a server ($$$)", "Learn the command line", "Install a dozen things you've never heard of", "Configure security certificates", "Connect APIs and tokens", "Debug when things break (they will)", "Keep everything updated weekly"].map(s => (
                  <li key={s} className="flex items-center gap-2.5 text-[13px] text-white/25">
                    <span className="w-1 h-1 rounded-full bg-white/15 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-white/[0.04]">
                <span className="text-[13px] text-white/25">If you&apos;re not a developer: <span className="text-[#FB7185]/60 font-medium">good luck</span></span>
              </div>
            </motion.div>
            <motion.div {...inView(0.06)} className="rounded-xl border border-[#53FCC3]/15 p-7 bg-[#53FCC3]/[0.02]">
              <h3 className="text-[11px] text-[#53FCC3] uppercase tracking-wider font-medium mb-5">With Jarvis.md</h3>
              <ul className="space-y-2.5">
                {["Pick a name for your assistant", "Choose how it should talk to you", "Start chatting — that's literally it"].map(s => (
                  <li key={s} className="flex items-center gap-2.5 text-[13px] text-jarvis-text-primary">
                    <Check className="w-3.5 h-3.5 text-[#53FCC3] flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-[#53FCC3]/10">
                <span className="text-[13px] text-[#53FCC3] font-semibold">Under 60 seconds. We handle the rest.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ TRUST — "No tech skills needed" section ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1140px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-[#FB7185] uppercase tracking-[0.15em] font-medium mb-3">You&apos;re in good hands</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Built for people, not developers.</span>
            </motion.h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Shield, title: "Your data stays private", desc: "Encrypted connections, isolated servers. Your conversations belong to you.", color: "#53FCC3" },
              { icon: Clock, title: "Always online", desc: "Your assistant works 24/7 — answering questions, handling tasks, even while you sleep.", color: "#A78BFA" },
              { icon: Globe, title: "Works in any language", desc: "Chat in English, Indonesian, Japanese, or any language. It adapts to you.", color: "#C5F9AC" },
              { icon: Users, title: "Real support", desc: "Stuck? Message us. A real human will help you — not a chatbot, not a FAQ page.", color: "#FB7185" },
            ].map((f, i) => (
              <motion.div key={f.title} {...inView(i * 0.05)} className="card-feature p-5">
                <f.icon className="w-4 h-4 mb-3" style={{ color: `${f.color}99` }} />
                <h3 className="text-[13px] font-semibold text-jarvis-text-primary mb-1">{f.title}</h3>
                <p className="text-[12px] text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING — ClawHosters-style friendly pricing ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1000px] mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <motion.p {...inView()} className="text-[11px] text-[#BEF264] uppercase tracking-[0.15em] font-medium mb-3">Pricing</motion.p>
            <motion.h2 {...inView(0.04)} className="text-display-md mb-3">
              <span className="text-gradient-subtle">Pick what fits. Change anytime.</span>
            </motion.h2>
            <motion.p {...inView(0.08)} className="text-[15px] text-jarvis-text-secondary">
              Start with 50 free messages. No credit card. Cancel whenever.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                name: "Starter", desc: "Bring your own AI key", price: "9", color: "#53FCC3",
                subtitle: "You have a ChatGPT or Claude API key? Plug it in and go.",
                features: ["Use your own AI provider", "All features included", "Persistent memory", "Web + Telegram access", "Unlimited messages"],
                cta: "Get Started", primary: false,
              },
              {
                name: "Pro", desc: "AI included — just chat", price: "19", badge: "Most Popular", color: "#A78BFA",
                subtitle: "Don't have an API key? Don't even know what that is? This one's for you.",
                features: ["AI built in — nothing to set up", "500K tokens per month", "15% credit discount", "All skills & tools", "Data export", "Email support"],
                cta: "Start Free Trial", primary: true,
              },
              {
                name: "Team", desc: "For your whole team", price: "39", color: "#FB7185",
                subtitle: "Give your team their own AI assistants. Everyone gets their own memory.",
                features: ["Everything in Pro", "Up to 5 team members", "2M tokens per month", "25% credit discount", "API access", "Priority support"],
                cta: "Contact Us", primary: false,
              },
            ].map(plan => (
              <motion.div
                key={plan.name}
                {...inView(0)}
                className={plan.primary
                  ? "relative rounded-xl border p-7"
                  : "rounded-xl border border-white/[0.06] p-7 bg-white/[0.015]"
                }
                style={plan.primary ? { borderColor: `${plan.color}25`, background: `linear-gradient(to bottom, ${plan.color}08, transparent)` } : {}}
              >
                {plan.badge && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 text-jarvis-bg text-[10px] font-semibold rounded-full whitespace-nowrap" style={{ background: plan.color }}>
                    {plan.badge}
                  </div>
                )}
                <h3 className="text-[15px] font-semibold text-jarvis-text-primary tracking-tight">{plan.name}</h3>
                <p className="text-[12px] text-white/30 mt-0.5 mb-2">{plan.desc}</p>
                <p className="text-[12px] text-jarvis-text-secondary leading-relaxed mb-5 italic">{plan.subtitle}</p>
                <div className="mb-6">
                  <span className="text-[2.5rem] text-jarvis-text-primary font-bold tracking-tight">${plan.price}</span>
                  <span className="text-[13px] text-white/30">/month</span>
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

      {/* ═══ FAQ — quick objection handlers ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[700px] mx-auto px-6 py-24">
          <motion.h2 {...inView()} className="text-display-md text-center mb-12">
            <span className="text-gradient-subtle">Questions? We got you.</span>
          </motion.h2>
          <div className="space-y-4">
            {[
              { q: "Do I need to know anything technical?", a: "Nope. If you can send a text message, you can use Jarvis.md. We handle everything behind the scenes." },
              { q: "What's an API key? Do I need one?", a: "It's like a password that lets your assistant use AI. If you have one, great — use our Starter plan. If not, our Pro plan includes everything. You don't need to know what it is." },
              { q: "Is my data safe?", a: "Yes. Your conversations are encrypted and stored on isolated servers. We can't read them. Nobody can." },
              { q: "Can I try it before paying?", a: "Absolutely. You get 50 free messages to test everything — no credit card required." },
              { q: "What can it actually do?", a: "Almost anything you'd ask an assistant to do: emails, scheduling, research, writing, organizing, reminding, translating. And you can teach it new things just by asking." },
            ].map((faq, i) => (
              <motion.div key={i} {...inView(i * 0.04)} className="rounded-xl border border-white/[0.06] p-5 bg-white/[0.015]">
                <h3 className="text-[14px] font-semibold text-jarvis-text-primary mb-1.5">{faq.q}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-[1.65]">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[600px] mx-auto px-6 py-24 text-center">
          <motion.h2 {...inView()} className="text-display-md mb-3">
            <span className="text-gradient-vivid">Your AI assistant is waiting.</span>
          </motion.h2>
          <motion.p {...inView(0.04)} className="text-[15px] text-jarvis-text-secondary mb-8">
            50 free messages. Ready in under a minute. No credit card.
          </motion.p>
          <motion.div {...inView(0.08)}>
            <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 !px-8 !py-3 text-[14px]">
              Get Started — It&apos;s Free <ArrowRight className="w-3.5 h-3.5" />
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
            <a href="#what-it-does" className="hover:text-white/40 transition-colors">What it does</a>
            <a href="#pricing" className="hover:text-white/40 transition-colors">Pricing</a>
            <Link href="/get-started" className="hover:text-white/40 transition-colors">Get Started</Link>
          </div>
          <p className="text-[11px] text-white/15">&copy; {new Date().getFullYear()} Jarvis.md</p>
        </div>
      </footer>
    </div>
  );
}
