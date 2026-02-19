'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRef, useState, useEffect } from 'react';
import { ArrowRight, Check, ChevronRight, Star, Mail, Calendar, Search, Brain, MessageSquare, Shield, Clock, Globe, Users, Sparkles, Zap, Bot, FileText, Send, Play } from 'lucide-react';
import { LobsterIcon, ClawIcon, TridentIcon, CoralIcon, ShellIcon, StarfishIcon, WaveIcon } from '@/components/icons/lobster-icons';

/* ─── Typing animation ─── */
function TypeWriter({ words, className }: { words: string[]; className?: string }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[idx];
    const speed = deleting ? 40 : 80;
    if (!deleting && text === word) {
      setTimeout(() => setDeleting(true), 2000);
      return;
    }
    if (deleting && text === '') {
      setDeleting(false);
      setIdx((i) => (i + 1) % words.length);
      return;
    }
    const timer = setTimeout(() => {
      setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [text, deleting, idx, words]);

  return (
    <span className={className}>
      {text}
      <span className="animate-pulse text-jarvis-accent">|</span>
    </span>
  );
}

/* ─── Anim helpers ─── */
const inV = (d = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay: d, ease: [0.25, 0.46, 0.45, 0.94] },
});
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const sidebarItems = [
  { icon: MessageSquare, label: 'Chat', active: true },
  { icon: Bot, label: 'Agents' },
  { icon: Zap, label: 'Skills' },
  { icon: Globe, label: 'Channels' },
  { icon: Brain, label: 'Memory' },
  { icon: FileText, label: 'History' },
];

const features = [
  { icon: Mail, title: 'Handles your email', desc: 'Reads, drafts, and sends — you just approve.', accent: '#E23D28' },
  { icon: Calendar, title: 'Manages your calendar', desc: 'Schedules, reschedules, and reminds. Never miss a beat.', accent: '#2AA5DC' },
  { icon: Search, title: 'Does your research', desc: 'Finds answers, compares options, summarizes pages.', accent: '#E23D28' },
  { icon: Brain, title: 'Remembers everything', desc: 'Context-aware memory that grows with every interaction.', accent: '#2AA5DC' },
  { icon: Shield, title: 'Always private', desc: 'Your data stays yours. BYOK for full control.', accent: '#E23D28' },
  { icon: Globe, title: 'Works everywhere', desc: 'Web, Telegram, API — your agent meets you where you are.', accent: '#2AA5DC' },
];

const steps = [
  { num: '01', title: 'Name your agent', desc: 'Give it a personality, a purpose, and a name. It takes 30 seconds.' },
  { num: '02', title: 'Choose your brain', desc: 'Use our managed AI with 50 free messages, or bring your own API key.' },
  { num: '03', title: 'Start chatting', desc: 'Your agent is live. Message it like a coworker — it handles the rest.' },
];

const plans = [
  { name: 'Starter', price: '$9', period: '/mo', desc: 'Bring your own API key. Full platform access.', badge: '', features: ['BYOK — use your own key', 'All AI models', 'Web + Telegram', 'Persistent memory', 'Agent skills & tools'], accent: 'border-white/[0.08]', btnClass: 'bg-white/[0.06] hover:bg-white/[0.1] text-white' },
  { name: 'Pro', price: '$19', period: '/mo', desc: "Don't have an API key? This one's for you.", badge: 'Most Popular', features: ['500K managed AI tokens', 'Everything in Starter', '15% credit discount', 'Priority support', 'Advanced analytics'], accent: 'border-jarvis-accent/40', btnClass: 'bg-jarvis-accent hover:bg-jarvis-accent-hover text-white' },
  { name: 'Team', price: '$39', period: '/mo', desc: 'For teams that want AI working across the board.', badge: '', features: ['2M managed tokens', 'Up to 5 team seats', 'API access', '25% credit discount', 'Everything in Pro'], accent: 'border-jarvis-sea/30', btnClass: 'bg-jarvis-sea hover:bg-jarvis-sea-deep text-white' },
];

const faqs = [
  { q: 'Do I need to know anything technical?', a: 'Nope. If you can type a message, you can use Jarvis.md. No code, no setup, no API jargon.' },
  { q: 'What does "bring your own key" mean?', a: 'You can plug in your own OpenAI, Anthropic, or Google API key. You pay them directly — we just provide the platform.' },
  { q: 'Can I try it for free?', a: 'Yes! Every new account gets 50 free AI messages. No credit card required.' },
  { q: "What's the difference between Starter and Pro?", a: "Starter is for people who have their own API key. Pro includes managed AI tokens so you don't need one." },
  { q: 'Can my agent use Telegram?', a: 'Yes — connect in one click or bring your own Telegram bot. Your agent responds there too.' },
];

const modelLogos = ['Anthropic', 'OpenAI', 'Google', 'Moonshot', 'DeepSeek', 'Mistral'];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen bg-[#050510] overflow-hidden">
      {/* ═══ Ambient glow ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[10%] w-[900px] h-[900px] bg-[#E23D28]/[0.03] rounded-full blur-[300px]" />
        <div className="absolute top-[40%] right-[-10%] w-[700px] h-[700px] bg-[#2AA5DC]/[0.025] rounded-full blur-[250px]" />
        <div className="absolute bottom-[-15%] left-[50%] w-[600px] h-[600px] bg-[#E23D28]/[0.02] rounded-full blur-[200px]" />
      </div>

      {/* ═══ Subtle grid bg ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      {/* ═══ Gradient bar ═══ */}
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8 }} style={{ transformOrigin: 'left' }} className="gradient-bar w-full relative z-20" />

      {/* ═══ NAV ═══ */}
      <motion.nav {...fadeUp} className="relative z-20 flex items-center justify-between max-w-[1280px] mx-auto px-8 py-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div whileHover={{ rotate: 10, scale: 1.08 }} className="w-9 h-9 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <LobsterIcon className="text-jarvis-accent" size={20} />
          </motion.div>
          <span className="text-[17px] font-bold tracking-[-0.02em] text-white">Jarvis.md</span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-white/50">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how" className="hover:text-white transition-colors">How It Works</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-[13px] font-medium text-white/60 hover:text-white transition-colors px-3 py-2">Login</Link>
          <Link href="/get-started" className="text-[13px] font-semibold bg-jarvis-accent hover:bg-jarvis-accent-hover text-white px-5 py-2.5 rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-jarvis-accent/20 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Get My AI Agent
          </Link>
        </div>
      </motion.nav>

      {/* ═══════════════════════════════════════════════
           HERO — Agent.so-style inset container
           ═══════════════════════════════════════════════ */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-8 pt-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative rounded-[28px] border border-white/[0.08] bg-gradient-to-br from-white/[0.03] to-transparent overflow-hidden"
        >
          {/* Corner diamond accents */}
          <div className="absolute top-4 left-4 w-2 h-2 rotate-45 border border-white/[0.15]" />
          <div className="absolute top-4 right-4 w-2 h-2 rotate-45 border border-white/[0.15]" />
          <div className="absolute bottom-4 left-4 w-2 h-2 rotate-45 border border-white/[0.15]" />
          <div className="absolute bottom-4 right-4 w-2 h-2 rotate-45 border border-white/[0.15]" />

          <div className="flex min-h-[560px]">
            {/* Left sidebar preview */}
            <div className="hidden lg:flex flex-col w-[200px] border-r border-white/[0.06] px-4 pt-8 pb-6 flex-shrink-0">
              <div className="flex items-center gap-2 mb-8 px-2">
                <div className="w-6 h-6 rounded-lg bg-jarvis-accent/20 flex items-center justify-center">
                  <LobsterIcon size={13} className="text-jarvis-accent" />
                </div>
                <span className="text-[12px] font-bold text-white/70">Jarvis.md</span>
              </div>
              <div className="space-y-1">
                {sidebarItems.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors ${item.active ? 'bg-jarvis-accent/10 text-jarvis-accent' : 'text-white/30 hover:text-white/50'}`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </motion.div>
                ))}
              </div>
              <div className="mt-auto pt-6 border-t border-white/[0.06]">
                <div className="px-2 text-[10px] text-white/20 font-medium">Powered by</div>
                <div className="px-2 mt-1 text-[11px] text-white/40 font-semibold">OpenClaw Engine</div>
              </div>
            </div>

            {/* Main hero content */}
            <div className="flex-1 flex flex-col lg:flex-row items-center gap-12 p-10 lg:p-16">
              {/* Text */}
              <div className="flex-1 max-w-[560px]">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-jarvis-accent/20 bg-jarvis-accent/[0.06] mb-6"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-jarvis-accent animate-pulse" />
                  <span className="text-[11px] font-semibold text-jarvis-accent tracking-wide uppercase">AI Agents Platform</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                  className="text-[3.5rem] sm:text-[4.2rem] font-extrabold tracking-[-0.04em] leading-[1.05] mb-5"
                >
                  <span className="text-white">Your AI is</span><br />
                  <TypeWriter
                    words={['unstoppable.', 'always on.', 'everywhere.', 'yours.']}
                    className="bg-gradient-to-r from-jarvis-accent via-[#F06449] to-jarvis-sea bg-clip-text text-transparent"
                  />
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55 }}
                  className="text-[16px] leading-[1.7] text-white/50 mb-8 max-w-[460px]"
                >
                  Deploy your personal AI agent in 30 seconds. It handles email, schedules, research, and more — while you focus on what matters.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 }}
                  className="flex items-center gap-3"
                >
                  <Link href="/get-started" className="bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-semibold text-[14px] px-7 py-3.5 rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/25 flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4" />
                    Start for Free
                  </Link>
                  <a href="#pricing" className="text-[13px] font-medium text-white/40 hover:text-white/70 transition-colors flex items-center gap-1.5 px-4 py-3.5">
                    Explore Pricing
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </motion.div>

                {/* Trust bar */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="mt-10 flex items-center gap-3"
                >
                  <span className="text-[10px] text-white/20 font-medium uppercase tracking-wider">Works with</span>
                  <div className="flex items-center gap-4">
                    {modelLogos.map((name) => (
                      <span key={name} className="text-[11px] font-semibold text-white/[0.15] hover:text-white/30 transition-colors">{name}</span>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Hero visual — 3D-ish portal glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.9 }}
                className="relative w-[320px] h-[320px] lg:w-[380px] lg:h-[380px] flex-shrink-0"
              >
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-jarvis-accent/20 via-transparent to-jarvis-sea/20 blur-[60px] animate-pulse" />
                {/* Mid ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-4 rounded-full border border-jarvis-accent/[0.12]"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-jarvis-accent/40" />
                </motion.div>
                {/* Inner ring */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-12 rounded-full border border-jarvis-sea/[0.12]"
                >
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full bg-jarvis-sea/40" />
                </motion.div>
                {/* Core */}
                <div className="absolute inset-20 rounded-full bg-gradient-to-br from-jarvis-accent/10 via-[#050510] to-jarvis-sea/10 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <LobsterIcon size={56} className="text-jarvis-accent/60" />
                  </motion.div>
                </div>
                {/* Floating orbs */}
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-6 right-10 w-6 h-6 rounded-full bg-jarvis-accent/20 blur-sm" />
                <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute bottom-10 left-6 w-4 h-4 rounded-full bg-jarvis-sea/25 blur-sm" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 3.5, repeat: Infinity }} className="absolute top-1/2 right-2 w-3 h-3 rounded-full bg-white/10 blur-sm" />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══ USE CASE MARQUEE ═══ */}
      <section className="relative z-10 border-y border-white/[0.04] py-5 overflow-hidden">
        <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} className="flex items-center gap-3 w-max">
          {[...Array(2)].flatMap((_, j) =>
            ['Read emails', 'Draft replies', 'Schedule meetings', 'Do research', 'Summarize docs', 'Track expenses', 'Write social posts', 'Create reports', 'Answer support tickets', 'Find best prices', 'Plan your week', 'Translate messages', 'Take notes', 'Remind deadlines'].map((t, i) => (
              <span key={`${j}-${i}`} className="flex-shrink-0 text-[12px] text-white/20 whitespace-nowrap px-4 py-1.5 rounded-full border border-white/[0.04] bg-white/[0.015] font-medium">{t}</span>
            ))
          )}
        </motion.div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="relative z-10 max-w-[1280px] mx-auto px-8 py-28">
        <motion.div {...inV()} className="text-center mb-16">
          <span className="text-[11px] font-semibold text-jarvis-accent uppercase tracking-[0.12em] mb-3 block">What It Does</span>
          <h2 className="text-[2.8rem] font-extrabold tracking-[-0.03em] text-white leading-tight">
            An AI agent that actually<br /><span className="bg-gradient-to-r from-jarvis-accent to-jarvis-sea bg-clip-text text-transparent">does things.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              {...inV(i * 0.06)}
              whileHover={{ y: -4, borderColor: f.accent + '30' }}
              className="group relative p-7 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-xl mb-5 flex items-center justify-center transition-all duration-300"
                style={{ backgroundColor: f.accent + '12' }}>
                <f.icon className="w-5 h-5 transition-colors duration-300" style={{ color: f.accent }} />
              </div>
              <h3 className="text-[16px] font-bold text-white mb-2">{f.title}</h3>
              <p className="text-[13px] text-white/40 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[900px] mx-auto px-8 py-28">
          <motion.div {...inV()} className="text-center mb-16">
            <span className="text-[11px] font-semibold text-jarvis-sea uppercase tracking-[0.12em] mb-3 block">How It Works</span>
            <h2 className="text-[2.8rem] font-extrabold tracking-[-0.03em] text-white">Three steps. That&apos;s it.</h2>
          </motion.div>
          <div className="space-y-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                {...inV(i * 0.1)}
                className="flex items-start gap-6 p-7 rounded-2xl border border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] transition-all"
              >
                <span className="text-[3rem] font-black tracking-[-0.04em] leading-none bg-gradient-to-b from-white/[0.08] to-transparent bg-clip-text text-transparent select-none">{s.num}</span>
                <div>
                  <h3 className="text-[18px] font-bold text-white mb-1.5">{s.title}</h3>
                  <p className="text-[14px] text-white/40 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[960px] mx-auto px-8 py-28">
          <motion.div {...inV()} className="text-center mb-14">
            <h2 className="text-[2.5rem] font-extrabold tracking-[-0.03em] text-white">Setting up AI yourself?</h2>
            <p className="text-[15px] text-white/40 mt-3">Compare the hard way vs. the Jarvis way.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-5">
            <motion.div {...inV(0.05)} className="p-7 rounded-2xl border border-white/[0.06] bg-white/[0.015]">
              <h3 className="text-[15px] font-bold text-white/50 mb-5">Traditional Setup</h3>
              {['Pick a model & provider', 'Get API keys', 'Write integration code', 'Build a frontend', 'Handle auth & billing', 'Deploy & maintain servers', 'Figure out memory & context'].map((t) => (
                <div key={t} className="flex items-center gap-3 py-2.5 border-b border-white/[0.03] last:border-0">
                  <div className="w-5 h-5 rounded-full border border-white/10 flex items-center justify-center text-white/20 text-[10px]">✕</div>
                  <span className="text-[13px] text-white/35">{t}</span>
                </div>
              ))}
            </motion.div>
            <motion.div {...inV(0.1)} className="p-7 rounded-2xl border border-jarvis-accent/20 bg-jarvis-accent/[0.03]">
              <h3 className="text-[15px] font-bold text-jarvis-accent mb-5">With Jarvis.md</h3>
              {['Choose a name & personality', 'Pick your AI brain', 'Start chatting', 'Connect Telegram in 1 click', 'Auto billing & credits', 'We handle all the servers', 'Built-in persistent memory'].map((t) => (
                <div key={t} className="flex items-center gap-3 py-2.5 border-b border-jarvis-accent/[0.06] last:border-0">
                  <div className="w-5 h-5 rounded-full bg-jarvis-accent/15 flex items-center justify-center">
                    <Check className="w-3 h-3 text-jarvis-accent" />
                  </div>
                  <span className="text-[13px] text-white/70">{t}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1060px] mx-auto px-8 py-28">
          <motion.div {...inV()} className="text-center mb-14">
            <span className="text-[11px] font-semibold text-jarvis-accent uppercase tracking-[0.12em] mb-3 block">Pricing</span>
            <h2 className="text-[2.8rem] font-extrabold tracking-[-0.03em] text-white">Simple, honest pricing.</h2>
            <p className="text-[15px] text-white/40 mt-3">Start free. Upgrade when you&apos;re ready.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {plans.map((p, i) => (
              <motion.div
                key={p.name}
                {...inV(i * 0.08)}
                whileHover={{ y: -4 }}
                className={`relative p-7 rounded-2xl border ${p.accent} bg-white/[0.015] hover:bg-white/[0.025] transition-all`}
              >
                {p.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] font-bold text-white rounded-full bg-jarvis-accent whitespace-nowrap">{p.badge}</div>
                )}
                <h3 className="text-[16px] font-bold text-white mb-1">{p.name}</h3>
                <p className="text-[12px] text-white/35 mb-5">{p.desc}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-[2.5rem] font-black tracking-[-0.04em] text-white">{p.price}</span>
                  <span className="text-[13px] text-white/30 font-medium">{p.period}</span>
                </div>
                <div className="space-y-3 mb-7">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5">
                      <Check className="w-3.5 h-3.5 text-jarvis-accent flex-shrink-0" />
                      <span className="text-[13px] text-white/50">{f}</span>
                    </div>
                  ))}
                </div>
                <Link href="/get-started" className={`block w-full text-center py-3 rounded-xl text-[13px] font-semibold transition-all ${p.btnClass}`}>
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[700px] mx-auto px-8 py-28">
          <motion.div {...inV()} className="text-center mb-14">
            <h2 className="text-[2.2rem] font-extrabold tracking-[-0.03em] text-white">Frequently asked</h2>
          </motion.div>
          <div className="space-y-2">
            {faqs.map((f, i) => (
              <motion.div key={i} {...inV(i * 0.04)} className="border border-white/[0.06] rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <span className="text-[14px] font-semibold text-white/80">{f.q}</span>
                  <ChevronRight className={`w-4 h-4 text-white/30 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <p className="px-6 pb-4 text-[13px] text-white/40 leading-relaxed">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[800px] mx-auto px-8 py-28 text-center">
          <motion.div {...inV()}>
            <div className="mb-6 inline-flex">
              <LobsterIcon size={48} className="text-jarvis-accent/30" />
            </div>
            <h2 className="text-[2.8rem] font-extrabold tracking-[-0.03em] text-white mb-4">Ready to meet your AI agent?</h2>
            <p className="text-[15px] text-white/40 mb-8 max-w-[420px] mx-auto">50 free messages. No credit card. Set up in 30 seconds.</p>
            <Link href="/get-started" className="inline-flex items-center gap-2.5 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-semibold text-[15px] px-8 py-4 rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/25">
              <Sparkles className="w-4.5 h-4.5" />
              Get Started — It&apos;s Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1280px] mx-auto px-8 py-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LobsterIcon size={16} className="text-jarvis-accent/50" />
            <span className="text-[12px] text-white/20 font-medium">© 2026 Jarvis.md</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-white/20 font-medium">
            <a href="#" className="hover:text-white/40 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/40 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/40 transition-colors">Contact</a>
          </div>
        </div>
        <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} transition={{ duration: 0.8 }} style={{ transformOrigin: 'left' }} className="gradient-bar w-full" />
      </footer>
    </div>
  );
}
