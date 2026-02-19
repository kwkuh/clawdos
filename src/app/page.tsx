"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Check, ChevronRight, Star, Mail, Calendar, Search, FileText, Brain, MessageSquare, Shield, Clock, Globe, Users } from "lucide-react";
import { LobsterIcon, ClawIcon, BubbleIcon, WaveIcon, TridentIcon, CoralIcon, ShellIcon, StarfishIcon, AnchorIcon } from "@/components/icons/lobster-icons";

/* ─── Animation variants ─── */
const stagger = { animate: { transition: { staggerChildren: 0.08 } } };
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const fadeScale = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const inV = (d = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, delay: d, ease: [0.25, 0.46, 0.45, 0.94] },
});
const cardHover = {
  whileHover: { y: -4, transition: { duration: 0.25 } },
};
const floatY = (dur: number, amp: number) => ({
  animate: { y: [0, -amp, 0], transition: { duration: dur, repeat: Infinity, ease: "easeInOut" } },
});
const floatRotate = (dur: number) => ({
  animate: { rotate: [0, 360], transition: { duration: dur, repeat: Infinity, ease: "linear" } },
});
const pulseGlow = (dur: number) => ({
  animate: { opacity: [0.3, 0.7, 0.3], scale: [1, 1.05, 1], transition: { duration: dur, repeat: Infinity, ease: "easeInOut" } },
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
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroParallax = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const heroBentoParallax = useTransform(scrollYProgress, [0, 1], [0, -30]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="relative min-h-screen bg-jarvis-bg overflow-hidden">
      {/* ═══ Animated ambient orbs ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div {...pulseGlow(6)} className="absolute top-[-25%] left-[-5%] w-[800px] h-[800px] bg-[#E23D28]/[0.04] rounded-full blur-[280px]" />
        <motion.div {...pulseGlow(8)} className="absolute top-[30%] right-[-15%] w-[700px] h-[700px] bg-[#2AA5DC]/[0.035] rounded-full blur-[250px]" />
        <motion.div {...pulseGlow(7)} className="absolute bottom-[-20%] left-[40%] w-[500px] h-[500px] bg-[#E23D28]/[0.025] rounded-full blur-[200px]" />
      </div>

      {/* ═══ Floating sea creatures — decorative ═══ */}
      <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
        <motion.div {...floatY(12, 15)} className="absolute top-[15%] right-[8%]">
          <motion.div {...floatRotate(40)}>
            <StarfishIcon size={32} className="text-jarvis-accent/[0.06]" />
          </motion.div>
        </motion.div>
        <motion.div {...floatY(10, 12)} className="absolute top-[55%] left-[5%]">
          <BubbleIcon size={28} className="text-jarvis-sea/[0.06]" />
        </motion.div>
        <motion.div {...floatY(14, 10)} className="absolute bottom-[25%] right-[12%]">
          <ShellIcon size={24} className="text-jarvis-accent/[0.05]" />
        </motion.div>
        <motion.div {...floatY(16, 18)} className="absolute top-[75%] left-[15%]">
          <motion.div {...floatRotate(50)}>
            <StarfishIcon size={20} className="text-jarvis-sea/[0.04]" />
          </motion.div>
        </motion.div>
        <motion.div {...floatY(11, 8)} className="absolute top-[35%] left-[85%]">
          <CoralIcon size={22} className="text-jarvis-accent/[0.04]" />
        </motion.div>
      </div>

      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} style={{ transformOrigin: "left" }} className="gradient-bar w-full relative z-20" />

      {/* ═══ NAV — fade in ═══ */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="relative z-20 flex items-center justify-between max-w-[1200px] mx-auto px-6 py-5"
      >
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div whileHover={{ rotate: 10, scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }} className="w-8 h-8 rounded-lg bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <LobsterIcon className="text-jarvis-accent" size={18} />
          </motion.div>
          <span className="font-bold text-[17px] tracking-tight text-jarvis-text-primary">
            Jarvis<span className="text-jarvis-accent">.md</span>
          </span>
        </Link>
        <div className="hidden sm:flex items-center gap-6 text-[14px]">
          <a href="#what-it-does" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Features</a>
          <a href="#pricing" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Pricing</a>
          <Link href="/get-started" className="text-jarvis-text-secondary hover:text-jarvis-text-primary transition-colors font-medium">Log in</Link>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Link href="/get-started" className="btn-primary flex items-center gap-2">
              Try Free <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
        <Link href="/get-started" className="sm:hidden btn-primary !px-5">Try Free</Link>
      </motion.nav>

      {/* ═══ HERO — parallax + stagger ═══ */}
      <section ref={heroRef} className="relative z-10 max-w-[1200px] mx-auto px-6 pt-16 sm:pt-24 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left text — parallax */}
          <motion.div style={{ y: heroParallax, opacity: heroOpacity }}>
            <motion.div variants={stagger} initial="initial" animate="animate">
              <motion.div variants={fadeUp} className="mb-8">
                <motion.div animate={{ opacity: [0.8, 1, 0.8] }} transition={{ duration: 2, repeat: Infinity }} className="badge">
                  <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-pulse-soft" />
                  50 free messages — no credit card
                </motion.div>
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-hero-mobile sm:text-hero mb-6">
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="text-gradient-subtle block"
                >Your own AI.</motion.span>
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.25 }}
                  className="text-gradient-red block"
                >Always on.</motion.span>
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.4 }}
                  className="text-gradient-sea block"
                >Always ready.</motion.span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-body-xl sm:text-[1.35rem] leading-[1.65] text-jarvis-text-secondary max-w-[520px] mb-10">
                Message it like a coworker. It reads your emails, drafts replies, schedules meetings, does research, and remembers everything.
                <span className="text-jarvis-text-primary font-medium"> No servers. No setup. No tech skills.</span>
              </motion.p>

              <motion.div variants={fadeUp} className="flex items-center gap-4 flex-wrap">
                <motion.div whileHover={{ scale: 1.04, boxShadow: "0 12px 40px rgba(226,61,40,0.3)" }} whileTap={{ scale: 0.97 }}>
                  <Link href="/get-started" className="btn-primary flex items-center gap-2.5 !px-8 !py-3.5 !text-[16px]">
                    Get Your AI Assistant <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <a href="#what-it-does" className="btn-secondary flex items-center gap-2 !px-6">
                    See what it can do <ChevronRight className="w-4 h-4" />
                  </a>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right — Animated bento grid with parallax */}
          <motion.div
            style={{ y: heroBentoParallax }}
            initial={{ opacity: 0, scale: 0.9, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="hidden lg:block"
          >
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-3 grid-rows-3 gap-3 max-w-[440px] ml-auto">
              {/* Big lobster card */}
              <motion.div variants={fadeScale} {...cardHover} className="col-span-2 row-span-2 rounded-2xl bg-gradient-to-br from-jarvis-accent/[0.08] to-jarvis-accent/[0.02] border border-jarvis-accent/15 p-6 flex flex-col justify-between relative overflow-hidden group hover:border-jarvis-accent/30 transition-all duration-500">
                <motion.div {...floatY(6, 5)}>
                  <LobsterIcon className="text-jarvis-accent/60 group-hover:text-jarvis-accent transition-colors duration-500" size={48} />
                </motion.div>
                <div>
                  <div className="text-[22px] font-bold text-jarvis-text-primary tracking-tight mb-1">AI that does things.</div>
                  <div className="text-[13px] text-jarvis-text-secondary leading-relaxed">Not another chatbot. A real assistant that handles your work.</div>
                </div>
                <motion.div {...floatY(8, 4)} className="absolute bottom-2 right-2 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-700">
                  <WaveIcon size={120} className="text-jarvis-accent" />
                </motion.div>
              </motion.div>

              {/* Email card */}
              <motion.div variants={fadeScale} {...cardHover} className="rounded-2xl bg-jarvis-sea/[0.06] border border-jarvis-sea/12 p-4 flex flex-col justify-between group hover:border-jarvis-sea/30 hover:bg-jarvis-sea/[0.1] transition-all duration-500">
                <motion.div whileHover={{ rotate: -10, scale: 1.15 }} transition={{ type: "spring" }}>
                  <ClawIcon className="text-jarvis-sea/60 group-hover:text-jarvis-sea transition-colors duration-500" size={24} />
                </motion.div>
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Email</div>
                  <div className="text-[11px] text-white/30">Reads, replies, sorts</div>
                </div>
              </motion.div>

              {/* Schedule card */}
              <motion.div variants={fadeScale} {...cardHover} className="rounded-2xl bg-jarvis-accent/[0.06] border border-jarvis-accent/12 p-4 flex flex-col justify-between group hover:border-jarvis-accent/30 hover:bg-jarvis-accent/[0.1] transition-all duration-500">
                <motion.div whileHover={{ rotate: 15 }} transition={{ type: "spring" }}>
                  <TridentIcon className="text-jarvis-accent/60 group-hover:text-jarvis-accent transition-colors duration-500" size={24} />
                </motion.div>
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Schedule</div>
                  <div className="text-[11px] text-white/30">Books & reminds</div>
                </div>
              </motion.div>

              {/* 24/7 card — animated counter */}
              <motion.div variants={fadeScale} {...cardHover} className="rounded-2xl bg-jarvis-sea/[0.06] border border-jarvis-sea/12 p-4 flex flex-col items-center justify-center group hover:border-jarvis-sea/30 hover:bg-jarvis-sea/[0.1] transition-all duration-500">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="text-[28px] font-black text-jarvis-sea/50 tracking-tighter group-hover:text-jarvis-sea/80 transition-colors duration-300"
                >24/7</motion.div>
                <div className="text-[10px] text-white/25 uppercase tracking-wider font-bold">Always On</div>
              </motion.div>

              {/* Memory card */}
              <motion.div variants={fadeScale} {...cardHover} className="rounded-2xl bg-gradient-to-br from-jarvis-accent/[0.06] to-jarvis-sea/[0.06] border border-white/[0.06] p-4 flex flex-col justify-between group hover:border-white/[0.15] transition-all duration-500">
                <motion.div whileHover={{ scale: 1.2 }} transition={{ type: "spring" }}>
                  <CoralIcon className="text-jarvis-accent/50 group-hover:text-jarvis-accent/80 transition-colors duration-500" size={24} />
                </motion.div>
                <div>
                  <div className="text-[13px] font-bold text-jarvis-text-primary">Memory</div>
                  <div className="text-[11px] text-white/30">Remembers you</div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <section className="relative z-10 border-y border-white/[0.04] py-6 overflow-hidden">
        <div className="marquee-track">
          {useCases.map((uc, i) => (
            <span key={i} className="flex-shrink-0 text-[13px] text-white/25 whitespace-nowrap px-4 py-2 rounded-full border border-white/[0.04] bg-white/[0.015] font-medium hover:text-white/50 hover:border-white/[0.1] hover:bg-white/[0.03] transition-all duration-300 cursor-default">
              {uc}
            </span>
          ))}
        </div>
      </section>

      {/* ═══ FEATURES — staggered cards with hover effects ═══ */}
      <section id="what-it-does" className="relative z-10 max-w-[1200px] mx-auto px-6 py-28">
        {/* Floating decorative starfish */}
        <motion.div {...floatY(10, 12)} className="absolute top-20 right-10 opacity-[0.04]">
          <StarfishIcon size={60} className="text-jarvis-accent" />
        </motion.div>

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
            { Icon: ClawIcon, title: "Handles your email", desc: "Reads, sorts, and summarizes your inbox. Drafts replies in your tone. Flags what's urgent.", color: "#E23D28" },
            { Icon: TridentIcon, title: "Manages your schedule", desc: "Books meetings, avoids conflicts, sends reminders. Syncs across time zones.", color: "#2AA5DC" },
            { Icon: BubbleIcon, title: "Does your research", desc: "Finds information, compares options, summarizes articles. Hours of Googling — done in seconds.", color: "#E23D28" },
            { Icon: CoralIcon, title: "Writes your content", desc: "Social posts, reports, proposals, emails. Writes in your voice, not robot-speak.", color: "#2AA5DC" },
            { Icon: ShellIcon, title: "Remembers everything", desc: "Knows your preferences, contacts, and projects. Never ask it the same thing twice.", color: "#E23D28" },
            { Icon: WaveIcon, title: "Works where you are", desc: "Chat on the web or connect Telegram. One conversation that follows you everywhere.", color: "#2AA5DC" },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              {...inV(i * 0.06)}
              whileHover={{ y: -6, boxShadow: `0 16px 48px ${f.color}15` }}
              transition={{ duration: 0.3 }}
              className="card-feature p-6 group cursor-default"
            >
              <motion.div
                whileHover={{ rotate: -8, scale: 1.15 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-500"
                style={{ backgroundColor: `${f.color}10`, border: `1px solid ${f.color}15` }}
              >
                <f.Icon className="transition-all duration-500 group-hover:drop-shadow-[0_0_8px_currentColor]" style={{ color: `${f.color}88` }} size={26} />
              </motion.div>
              <h3 className="text-[16px] font-bold text-jarvis-text-primary mb-1.5 tracking-tight">{f.title}</h3>
              <p className="text-[13.5px] text-jarvis-text-secondary leading-[1.65]">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.p {...inV(0.2)} className="text-center mt-10 text-[14px] text-jarvis-text-secondary">
          And hundreds more — teach it new tasks just by asking. <span className="italic text-white/30">Seriously.</span>
        </motion.p>
      </section>

      {/* ═══ SOCIAL PROOF — slide in from sides ═══ */}
      <section className="relative z-10 border-y border-white/[0.04]">
        <div className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { quote: "It's like having a full-time assistant for the price of a Netflix subscription.", color: "#E23D28", from: -30 },
              { quote: "I just message it what I need. No menus, no buttons. It just works.", color: "#2AA5DC", from: 0 },
              { quote: "My AI runs 24/7. It replies to clients while I sleep.", color: "#E23D28", from: 30 },
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: t.from }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{ y: -4, boxShadow: `0 12px 40px ${t.color}10` }}
                className="rounded-xl border border-white/[0.06] p-6 bg-white/[0.015] transition-all duration-300"
              >
                <motion.div whileHover={{ rotate: 15, scale: 1.1 }} transition={{ type: "spring" }}>
                  <LobsterIcon className="mb-3 opacity-30" style={{ color: t.color }} size={22} />
                </motion.div>
                <p className="text-[14px] text-jarvis-text-primary leading-[1.7] italic">&ldquo;{t.quote}&rdquo;</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS — animated step icons ═══ */}
      <section id="how-it-works" className="relative z-10">
        <div className="max-w-[1200px] mx-auto px-6 py-28">
          {/* Floating anchor decoration */}
          <motion.div {...floatY(14, 10)} className="absolute top-24 left-8 opacity-[0.03]">
            <AnchorIcon size={70} className="text-jarvis-sea" />
          </motion.div>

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
              <motion.div
                key={s.n}
                {...inV(i * 0.12)}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5, boxShadow: `0 0 30px ${s.color}20` }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center transition-all duration-500"
                  style={{ backgroundColor: `${s.color}08`, border: `1px solid ${s.color}15` }}
                >
                  <s.Icon className="group-hover:drop-shadow-[0_0_12px_currentColor] transition-all duration-500" style={{ color: `${s.color}70` }} size={32} />
                </motion.div>
                <h3 className="text-[17px] font-bold text-jarvis-text-primary mb-2 tracking-tight">{s.title}</h3>
                <p className="text-[14px] text-jarvis-text-secondary leading-[1.65]">{s.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Animated connecting lines between steps (desktop) */}
          <div className="hidden md:flex justify-center mt-[-180px] mb-[120px] max-w-[960px] mx-auto px-[120px]">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.5 }}
              style={{ transformOrigin: "left" }}
              className="flex-1 h-[1px] bg-gradient-to-r from-[#E23D28]/20 via-[#2AA5DC]/20 to-[#E23D28]/20 mt-[34px]"
            />
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON — slide in panels ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[960px] mx-auto px-6 py-28">
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3rem] text-center mb-16">
            <span className="text-gradient-subtle">Deploying AI shouldn&apos;t</span>
            <br />
            <span className="text-gradient-red">require an engineer.</span>
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-5">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-xl border border-white/[0.06] p-8 bg-white/[0.015]"
            >
              <h3 className="text-[12px] text-white/30 uppercase tracking-[0.15em] font-bold mb-6">Setting up AI yourself</h3>
              <ul className="space-y-3">
                {["Rent a server ($$$)", "Learn the command line", "Install a dozen things you've never heard of", "Configure security certificates", "Connect APIs and tokens", "Debug when things break (they will)", "Maintain it every week"].map((s, i) => (
                  <motion.li
                    key={s}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.06 }}
                    className="flex items-center gap-3 text-[14px] text-white/25"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white/15 flex-shrink-0" />{s}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-white/[0.04]">
                <span className="text-[14px] text-white/25">If you&apos;re not a developer: <span className="text-jarvis-accent/70 font-bold">good luck</span></span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="rounded-xl border-2 border-jarvis-accent/20 p-8 bg-jarvis-accent/[0.03] relative overflow-hidden"
            >
              <motion.div {...floatY(8, 5)} className="absolute top-4 right-4 opacity-[0.06] group-hover:opacity-[0.12] transition-opacity">
                <LobsterIcon size={80} className="text-jarvis-accent" />
              </motion.div>
              <h3 className="text-[12px] text-jarvis-accent uppercase tracking-[0.15em] font-bold mb-6">With Jarvis.md</h3>
              <ul className="space-y-3">
                {["Pick a name for your assistant", "Choose how it should talk to you", "Start chatting — that's literally it"].map((s, i) => (
                  <motion.li
                    key={s}
                    initial={{ opacity: 0, x: 10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-center gap-3 text-[15px] text-jarvis-text-primary font-medium"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 400 }}
                    >
                      <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0" />
                    </motion.div>
                    {s}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-jarvis-accent/10">
                <span className="text-[16px] text-jarvis-accent font-black">Under 60 seconds. We handle the rest.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ TRUST ═══ */}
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
              <motion.div
                key={f.title}
                {...inV(i * 0.06)}
                whileHover={{ y: -4, boxShadow: `0 12px 40px ${f.color}10` }}
                className="card-feature p-6 transition-all duration-300"
              >
                <motion.div whileHover={{ scale: 1.15, rotate: -5 }} transition={{ type: "spring" }}>
                  <f.Icon className="mb-3" style={{ color: `${f.color}66` }} size={26} />
                </motion.div>
                <h3 className="text-[14px] font-bold text-jarvis-text-primary mb-1.5">{f.title}</h3>
                <p className="text-[13px] text-jarvis-text-secondary leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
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
            ].map((plan, pi) => (
              <motion.div
                key={plan.name}
                {...inV(pi * 0.08)}
                whileHover={{ y: -6, boxShadow: plan.primary ? `0 20px 60px ${plan.color}20` : `0 16px 48px rgba(255,255,255,0.02)` }}
                className={plan.primary
                  ? "relative rounded-xl border-2 p-8 transition-all duration-300"
                  : "rounded-xl border border-white/[0.06] p-8 bg-white/[0.015] transition-all duration-300"
                }
                style={plan.primary ? { borderColor: `${plan.color}30`, background: `linear-gradient(to bottom, ${plan.color}08, transparent)` } : {}}
              >
                {plan.badge && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, type: "spring" }}
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-white text-[11px] font-bold rounded-full whitespace-nowrap"
                    style={{ background: plan.color }}
                  >
                    {plan.badge}
                  </motion.div>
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
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href="/get-started"
                    className={`${plan.primary ? "btn-primary" : "btn-secondary"} w-full text-center block`}
                    style={plan.primary ? { background: plan.color } : {}}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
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
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -2, borderColor: "rgba(255,255,255,0.12)" }}
                className="rounded-xl border border-white/[0.06] p-6 bg-white/[0.015] transition-all duration-300"
              >
                <h3 className="text-[15px] font-bold text-jarvis-text-primary mb-2">{faq.q}</h3>
                <p className="text-[14px] text-jarvis-text-secondary leading-[1.65]">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA — with floating lobster ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[700px] mx-auto px-6 py-28 text-center relative">
          <motion.div
            {...floatY(8, 12)}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <LobsterIcon size={280} className="text-jarvis-accent opacity-[0.025]" />
          </motion.div>
          <motion.h2 {...inV()} className="text-display-xl sm:text-[3.5rem] mb-4 relative z-10">
            <span className="text-gradient-fire">Your AI assistant is waiting.</span>
          </motion.h2>
          <motion.p {...inV(0.06)} className="text-body-xl text-jarvis-text-secondary mb-10 relative z-10">
            50 free messages. Ready in under a minute. No credit card.
          </motion.p>
          <motion.div {...inV(0.1)} className="relative z-10">
            <motion.div whileHover={{ scale: 1.05, boxShadow: "0 16px 48px rgba(226,61,40,0.35)" }} whileTap={{ scale: 0.97 }}>
              <Link href="/get-started" className="btn-primary inline-flex items-center gap-2.5 !px-10 !py-4 !text-[17px]">
                Get Started — It&apos;s Free <ArrowRight className="w-4.5 h-4.5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ transformOrigin: "left" }} className="gradient-bar w-full relative z-10" />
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
