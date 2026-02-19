"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Star, Mail, Calendar, Search, FileText, Brain, MessageSquare, Shield, Clock, Globe, Users } from "lucide-react";
import { LobsterIcon, ClawIcon, BubbleIcon, WaveIcon, TridentIcon, CoralIcon, ShellIcon } from "@/components/icons/lobster-icons";

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: d, ease: [0.25, 0.46, 0.45, 0.94] },
});
const inV = (d = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, delay: d, ease: [0.25, 0.46, 0.45, 0.94] },
});

const useCases = [
  "Read & summarize emails", "Draft replies for you", "Schedule meetings",
  "Translate messages", "Summarize documents", "Remind you of deadlines",
  "Plan your week", "Research competitors", "Track expenses",
  "Write social posts", "Generate reports", "Answer support tickets",
  "Find best prices", "Create presentations", "Take meeting notes",
  "Read & summarize emails", "Draft replies for you", "Schedule meetings",
  "Translate messages", "Summarize documents", "Remind you of deadlines",
  "Plan your week", "Research competitors", "Track expenses",
  "Write social posts", "Generate reports", "Answer support tickets",
  "Find best prices", "Create presentations", "Take meeting notes",
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* Red x Sea ambient glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-25%] left-[0%] w-[800px] h-[800px] bg-[#E23D28]/[0.04] rounded-full blur-[280px]" />
        <div className="absolute top-[30%] right-[-15%] w-[700px] h-[700px] bg-[#2AA5DC]/[0.03] rounded-full blur-[250px]" />
        <div className="absolute bottom-[-20%] left-[40%] w-[500px] h-[500px] bg-[#E23D28]/[0.02] rounded-full blur-[200px]" />
      </div>

      <div className="gradient-bar w-full relative z-20" />

      {/* NAV */}
      <nav className="relative z-20 flex items-center justify-between max-w-[1200px] mx-auto px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <LobsterIcon className="text-jarvis-accent" size={18} />
          </div>
          <span className="font-bold text-[17px] tracking-tight text-jarvis-text-primary">
            Jarvis<span className="text-jarvis-accent">.md</span>
          </span>
        </Link>
        <div className="hidden sm:flex items-center gap-6 text-[14px]">
          <a href="#what-it-does" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Features</a>
          <a href="#pricing" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Pricing</a>
          <Link href="/get-started" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Log in</Link>
          <Link href="/get-started" className="btn-primary flex items-center gap-2">
            Try Free <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <Link href="/get-started" className="sm:hidden btn-primary !px-5">Try Free</Link>
      </nav>

      {/* ═══ HERO — Left text + Right bento visual ═══ */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-6 pt-16 sm:pt-24 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Text */}
          <div>
            <motion.div {...fade(0)} className="mb-8">
              <div className="badge">
                <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
                50 free messages — no credit card
              </div>
            </motion.div>

            <motion.h1 {...fade(0.06)} className="text-hero-mobile sm:text-hero mb-6">
              <span className="text-gradient-subtle">Your own AI.</span>
              <br />
              <span className="text-gradient-red">Always on.</span>
              <br />
              <span className="text-gradient-sea">Always ready.</span>
            </motion.h1>

            <motion.p {...fade(0.14)} className="text-body-xl sm:text-[1.35rem] leading-[1.65] text-jarvis-text-secondary max-w-[520px] mb-10">
              Message it like a coworker. It reads your emails, drafts replies, schedules meetings, does research, and remembers everything.
              <span className="text-jarvis-text-primary font-medium"> No servers. No setup. No tech skills.</span>
            </motion.p>

            <motion.div {...fade(0.2)} className="flex items-center gap-4 flex-wrap">
              <Link href="/get-started" className="btn-primary flex items-center gap-2.5 !px-8 !py-3.5 !text-[16px]">
                Get Your AI Assistant <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#what-it-does" className="btn-secondary flex items-center gap-2 !px-6">
                See what it can do <ChevronRight className="w-4 h-4" />
              </a>
            </motion.div>
          </div>

          {/* Right — Lobster bento grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="hidden lg:block"
          >
            <div className="grid grid-cols-3 grid-rows-3 gap-3 max-w-[440px] ml-auto">
              {/* Big lobster card — spans 2 cols */}
              <div className="col-span-2 row-span-2 rounded-2xl bg-gradient-to-br from-jarvis-accent/[0.08] to-jarvis-accent/[0.02] border border-jarvis-accent/15 p-6 flex flex-col justify-between relative overflow-hidden group hover:border-jarvis-accent/25 transition-all duration-500">
                <LobsterIcon className="text-jarvis-accent/60 group-hover:text-jarvis-accent/80 transition-colors duration-500" size={48} />
                <div>
                  <div className="text-[22px] font-bold text-jarvis-text-primary tracking-tight mb-1">AI that does things.</div>
                  <div className="text-[13px] text-jarvis-text-secondary leading-relaxed">Not another chatbot. A real assistant that handles your work.</div>
                </div>
                {/* Decorative wave */}
                <div className="absolute bottom-0 right-0 opacity-[0.04]">
                  <WaveIcon size={120} className="text-jarvis-accent" />
                </div>
              </div>

              {/* Email card */}
              <div className="rounded-2xl bg-jarvis-sea/[0.06] border border-jarvis-sea/12 p-4 flex flex-col justify-between group hover:border-jarvis-sea/25 transition-all duration-500">
                <ClawIcon className="text-jarvis-sea/60 group-hover:text-jarvis-sea/80 transition-colors duration-500" size={24} />
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Email</div>
                  <div className="text-[11px] text-white/30">Reads, replies, sorts</div>
                </div>
              </div>

              {/* Calendar card */}
              <div className="rounded-2xl bg-jarvis-accent/[0.06] border border-jarvis-accent/12 p-4 flex flex-col justify-between group hover:border-jarvis-accent/25 transition-all duration-500">
                <TridentIcon className="text-jarvis-accent/60 group-hover:text-jarvis-accent/80 transition-colors duration-500" size={24} />
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Schedule</div>
                  <div className="text-[11px] text-white/30">Books & reminds</div>
                </div>
              </div>

              {/* 24/7 card */}
              <div className="rounded-2xl bg-jarvis-sea/[0.06] border border-jarvis-sea/12 p-4 flex flex-col items-center justify-center group hover:border-jarvis-sea/25 transition-all duration-500">
                <div className="text-[28px] font-black text-jarvis-sea/50 tracking-tighter group-hover:text-jarvis-sea/70 transition-colors">24/7</div>
                <div className="text-[10px] text-white/25 uppercase tracking-wider font-bold">Always On</div>
              </div>

              {/* Memory card */}
              <div className="rounded-2xl bg-gradient-to-br from-jarvis-accent/[0.06] to-jarvis-sea/[0.06] border border-white/[0.06] p-4 flex flex-col justify-between group hover:border-white/[0.12] transition-all duration-500">
                <CoralIcon className="text-jarvis-accent/50 group-hover:text-jarvis-accent/70 transition-colors duration-500" size={24} />
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Memory</div>
                  <div className="text-[11px] text-white/30">Remembers you</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="relative z-10 border-y border-white/[0.04] py-6 overflow-hidden">
        <div className="marquee-track">
          {useCases.map((uc, i) => (
            <span key={i} className="flex-shrink-0 text-[13px] text-white/25 whitespace-nowrap px-4 py-2 rounded-full border border-white/[0.04] bg-white/[0.015] font-medium">
              {uc}
            </span>
          ))}
        </div>
      </section>

      {/* ═══ WHAT IT DOES — lobster icons in feature cards ═══ */}
      <section id="what-it-does" className="relative z-10 max-w-[1200px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3.5rem] mb-4">
            <span className="text-gradient-subtle">Tell it what you need.</span>
            <br />
            <span className="text-gradient-red">In plain English.</span>
          </motion.h2>
          <motion.p {...inV(0.06)} className="text-body-xl text-jarvis-text-secondary max-w-xl mx-auto">
            No buttons to learn. No apps to install. Just type what you want — like texting a really smart assistant.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { Icon: ClawIcon, Fallback: Mail, title: "Handles your email", desc: "Reads, sorts, and summarizes your inbox. Drafts replies in your tone. Flags what's urgent.", color: "#E23D28" },
            { Icon: TridentIcon, Fallback: Calendar, title: "Manages your schedule", desc: "Books meetings, avoids conflicts, sends reminders. Syncs across time zones.", color: "#2AA5DC" },
            { Icon: BubbleIcon, Fallback: Search, title: "Does your research", desc: "Finds information, compares options, summarizes articles. Hours of Googling — done in seconds.", color: "#E23D28" },
            { Icon: CoralIcon, Fallback: FileText, title: "Writes your content", desc: "Social posts, reports, proposals, emails. Writes in your voice, not robot-speak.", color: "#2AA5DC" },
            { Icon: ShellIcon, Fallback: Brain, title: "Remembers everything", desc: "Knows your preferences, contacts, and projects. Never ask it the same thing twice.", color: "#E23D28" },
            { Icon: WaveIcon, Fallback: MessageSquare, title: "Works where you are", desc: "Chat on the web or connect Telegram. One conversation that follows you everywhere.", color: "#2AA5DC" },
          ].map((f, i) => (
            <motion.div key={f.title} {...inV(i * 0.04)} className="card-feature p-6 group">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300" style={{ backgroundColor: `${f.color}10`, border: `1px solid ${f.color}15` }}>
                  <f.Icon className="transition-colors duration-300" style={{ color: `${f.color}88` }} size={22} />
                </div>
              </div>
              <h3 className="text-[16px] font-bold text-jarvis-text-primary mb-1.5 tracking-tight">{f.title}</h3>
              <p className="text-[13.5px] text-jarvis-text-secondary leading-[1.65]">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.p {...inV(0.15)} className="text-center mt-10 text-[14px] text-jarvis-text-secondary">
          And hundreds more — teach it new tasks just by asking. <span className="italic text-white/30">Seriously.</span>
        </motion.p>
      </section>

      {/* SOCIAL PROOF */}
      <section className="relative z-10 border-y border-white/[0.04]">
        <div className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { quote: "It's like having a full-time assistant for the price of a Netflix subscription.", color: "#E23D28" },
              { quote: "I just message it what I need. No menus, no buttons. It just works.", color: "#2AA5DC" },
              { quote: "My AI runs 24/7. It replies to clients while I sleep.", color: "#E23D28" },
            ].map((t, i) => (
              <motion.div key={i} {...inV(i * 0.06)} className="rounded-xl border border-white/[0.06] p-6 bg-white/[0.015]">
                <LobsterIcon className="mb-3 opacity-30" style={{ color: t.color }} size={20} />
                <p className="text-[14px] text-jarvis-text-primary leading-[1.7] italic">&ldquo;{t.quote}&rdquo;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative z-10">
        <div className="max-w-[1200px] mx-auto px-6 py-28">
          <div className="text-center mb-16">
            <motion.h2 {...inV()} className="text-display-xl sm:text-[3.5rem] mb-4">
              <span className="text-gradient-subtle">Three steps.</span>
              {" "}
              <span className="text-gradient-red">That&apos;s it.</span>
            </motion.h2>
            <motion.p {...inV(0.06)} className="text-body-xl text-jarvis-text-secondary">
              No servers. No coding. No tech skills needed.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-10 max-w-[960px] mx-auto">
            {[
              { n: "1", title: "Name your assistant", desc: "Pick a name, choose a personality. Friendly, professional, creative — you decide how it talks to you.", Icon: LobsterIcon, color: "#E23D28" },
              { n: "2", title: "Connect your channels", desc: "Chat on the web right away, or connect Telegram for on-the-go. One tap — no config files.", Icon: WaveIcon, color: "#2AA5DC" },
              { n: "3", title: "Start chatting", desc: "Just type what you need. Your assistant is live, remembers your conversations, works 24/7.", Icon: ClawIcon, color: "#E23D28" },
            ].map((s, i) => (
              <motion.div key={s.n} {...inV(i * 0.08)} className="text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ backgroundColor: `${s.color}08`, border: `1px solid ${s.color}15` }}>
                  <s.Icon className="" style={{ color: `${s.color}70` }} size={28} />
                </div>
                <h3 className="text-[17px] font-bold text-jarvis-text-primary mb-2 tracking-tight">{s.title}</h3>
                <p className="text-[14px] text-jarvis-text-secondary leading-[1.65]">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[960px] mx-auto px-6 py-28">
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3rem] text-center mb-16">
            <span className="text-gradient-subtle">Deploying AI shouldn&apos;t</span>
            <br />
            <span className="text-gradient-red">require an engineer.</span>
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-5">
            <motion.div {...inV()} className="rounded-xl border border-white/[0.06] p-8 bg-white/[0.015]">
              <h3 className="text-[12px] text-white/30 uppercase tracking-[0.15em] font-bold mb-6">Setting up AI yourself</h3>
              <ul className="space-y-3">
                {["Rent a server ($$$)", "Learn the command line", "Install a dozen things you've never heard of", "Configure security certificates", "Connect APIs and tokens", "Debug when things break (they will)", "Maintain it every week"].map(s => (
                  <li key={s} className="flex items-center gap-3 text-[14px] text-white/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/15 flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-white/[0.04]">
                <span className="text-[14px] text-white/25">If you&apos;re not a developer: <span className="text-jarvis-accent/70 font-bold">good luck</span></span>
              </div>
            </motion.div>
            <motion.div {...inV(0.08)} className="rounded-xl border-2 border-jarvis-accent/20 p-8 bg-jarvis-accent/[0.03] relative overflow-hidden">
              <div className="absolute top-4 right-4 opacity-[0.06]">
                <LobsterIcon size={80} className="text-jarvis-accent" />
              </div>
              <h3 className="text-[12px] text-jarvis-accent uppercase tracking-[0.15em] font-bold mb-6">With Jarvis.md</h3>
              <ul className="space-y-3">
                {["Pick a name for your assistant", "Choose how it should talk to you", "Start chatting — that's literally it"].map(s => (
                  <li key={s} className="flex items-center gap-3 text-[15px] text-jarvis-text-primary font-medium">
                    <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0" />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-jarvis-accent/10">
                <span className="text-[16px] text-jarvis-accent font-black">Under 60 seconds. We handle the rest.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1200px] mx-auto px-6 py-28">
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3rem] text-center mb-16">
            <span className="text-gradient-subtle">Built for people,</span>
            {" "}
            <span className="text-gradient-sea">not developers.</span>
          </motion.h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { Icon: ShellIcon, title: "Your data stays private", desc: "Encrypted connections, isolated servers. Your conversations belong to you.", color: "#E23D28" },
              { Icon: TridentIcon, title: "Always online", desc: "Works 24/7 — handling tasks, answering questions, even while you sleep.", color: "#2AA5DC" },
              { Icon: WaveIcon, title: "Any language", desc: "Chat in English, Indonesian, Japanese — it adapts to you.", color: "#E23D28" },
              { Icon: BubbleIcon, title: "Real support", desc: "Stuck? A real human will help — not a chatbot, not a FAQ page.", color: "#2AA5DC" },
            ].map((f, i) => (
              <motion.div key={f.title} {...inV(i * 0.04)} className="card-feature p-6">
                <f.Icon className="mb-3" style={{ color: `${f.color}66` }} size={22} />
                <h3 className="text-[14px] font-bold text-jarvis-text-primary mb-1.5">{f.title}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1060px] mx-auto px-6 py-28">
          <div className="text-center mb-16">
            <motion.h2 {...inV()} className="text-display-xl sm:text-[3rem] mb-4">
              <span className="text-gradient-subtle">Pick what fits.</span>
              {" "}
              <span className="text-gradient-red">Change anytime.</span>
            </motion.h2>
            <motion.p {...inV(0.06)} className="text-body-xl text-jarvis-text-secondary">
              Start with 50 free messages. No credit card. Cancel whenever.
            </motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                name: "Starter", desc: "Bring your own AI key", price: "9", color: "#E23D28",
                subtitle: "Got a ChatGPT or Claude API key? Plug it in and go.",
                features: ["Use your own AI provider", "All features included", "Persistent memory", "Web + Telegram", "Unlimited messages"],
                cta: "Get Started", primary: false,
              },
              {
                name: "Pro", desc: "AI included — just chat", price: "19", badge: "Most Popular", color: "#2AA5DC",
                subtitle: "Don't have an API key? Don't even know what that is? This one's for you.",
                features: ["AI built in — nothing to set up", "500K tokens per month", "15% credit discount", "All skills & tools", "Data export", "Email support"],
                cta: "Start Free Trial", primary: true,
              },
              {
                name: "Team", desc: "For your whole team", price: "39", color: "#E23D28",
                subtitle: "Give everyone their own AI assistant. Each one remembers its own conversations.",
                features: ["Everything in Pro", "Up to 5 team members", "2M tokens per month", "25% credit discount", "API access", "Priority support"],
                cta: "Contact Us", primary: false,
              },
            ].map(plan => (
              <motion.div
                key={plan.name}
                {...inV(0)}
                className={plan.primary
                  ? "relative rounded-xl border-2 p-8"
                  : "rounded-xl border border-white/[0.06] p-8 bg-white/[0.015]"
                }
                style={plan.primary ? { borderColor: `${plan.color}30`, background: `linear-gradient(to bottom, ${plan.color}08, transparent)` } : {}}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-white text-[11px] font-bold rounded-full whitespace-nowrap" style={{ background: plan.color }}>
                    {plan.badge}
                  </div>
                )}
                <h3 className="text-[17px] font-bold text-jarvis-text-primary tracking-tight">{plan.name}</h3>
                <p className="text-[12px] text-white/30 mt-1 mb-2">{plan.desc}</p>
                <p className="text-[12.5px] text-jarvis-text-secondary leading-relaxed mb-6 italic">{plan.subtitle}</p>
                <div className="mb-7">
                  <span className="text-[3rem] text-jarvis-text-primary font-black tracking-tight">${plan.price}</span>
                  <span className="text-[15px] text-white/30 font-medium">/mo</span>
                </div>
                <ul className="space-y-2.5 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-[14px] text-jarvis-text-secondary">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: plan.color }} />{f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/get-started"
                  className={`${plan.primary ? "btn-primary" : "btn-secondary"} w-full text-center block`}
                  style={plan.primary ? { background: plan.color } : {}}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[750px] mx-auto px-6 py-28">
          <motion.h2 {...inV()} className="text-display-lg text-center mb-14">
            <span className="text-gradient-subtle">Questions?</span>
            {" "}
            <span className="text-gradient-sea">We got you.</span>
          </motion.h2>
          <div className="space-y-4">
            {[
              { q: "Do I need to know anything technical?", a: "Nope. If you can send a text message, you can use Jarvis.md. We handle everything behind the scenes." },
              { q: "What's an API key? Do I need one?", a: "It's like a password for AI services. If you have one — great, use Starter. If not, our Pro plan includes everything. You don't need to know what it is." },
              { q: "Is my data safe?", a: "Yes. Your conversations are encrypted and stored on isolated servers. We can't read them. Nobody can." },
              { q: "Can I try it before paying?", a: "Absolutely. 50 free messages, no credit card. Test everything first." },
              { q: "What can it actually do?", a: "Almost anything: emails, scheduling, research, writing, organizing, translating. And you can teach it new things just by asking." },
            ].map((faq, i) => (
              <motion.div key={i} {...inV(i * 0.04)} className="rounded-xl border border-white/[0.06] p-6 bg-white/[0.015]">
                <h3 className="text-[15px] font-bold text-jarvis-text-primary mb-2">{faq.q}</h3>
                <p className="text-[14px] text-jarvis-text-secondary leading-[1.65]">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[700px] mx-auto px-6 py-28 text-center relative">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
            <LobsterIcon size={300} className="text-jarvis-accent" />
          </div>
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3.5rem] mb-4 relative z-10">
            <span className="text-gradient-fire">Your AI assistant is waiting.</span>
          </motion.h2>
          <motion.p {...inV(0.06)} className="text-body-xl text-jarvis-text-secondary mb-10 relative z-10">
            50 free messages. Ready in under a minute. No credit card.
          </motion.p>
          <motion.div {...inV(0.1)} className="relative z-10">
            <Link href="/get-started" className="btn-primary inline-flex items-center gap-2.5 !px-10 !py-4 !text-[17px]">
              Get Started — It&apos;s Free <ArrowRight className="w-4.5 h-4.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <div className="gradient-bar w-full relative z-10" />
      <footer className="relative z-10 py-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LobsterIcon className="text-jarvis-accent/50" size={16} />
            <span className="text-[14px] text-white/25 font-medium">Jarvis<span className="text-jarvis-accent/50">.md</span></span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-white/20 font-medium">
            <a href="#what-it-does" className="hover:text-white/40 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white/40 transition-colors">Pricing</a>
            <Link href="/get-started" className="hover:text-white/40 transition-colors">Get Started</Link>
          </div>
          <p className="text-[12px] text-white/15">&copy; {new Date().getFullYear()} Jarvis.md</p>
        </div>
      </footer>
    </div>
  );
}
