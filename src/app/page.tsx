'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowRight, Check, ChevronRight, Sparkles, Mail, Calendar, Search, Brain, Shield, Globe, MessageSquare, Bot, Zap, FileText } from 'lucide-react';
import { LobsterIcon, ClawIcon, TridentIcon, CoralIcon, ShellIcon, StarfishIcon, WaveIcon } from '@/components/icons/lobster-icons';

/* ─── Typing animation ─── */
function TypeWriter({ words, className }: { words: string[]; className?: string }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const word = words[idx];
    const speed = deleting ? 40 : 80;
    if (!deleting && text === word) { setTimeout(() => setDeleting(true), 2200); return; }
    if (deleting && text === '') { setDeleting(false); setIdx((i) => (i + 1) % words.length); return; }
    const t = setTimeout(() => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)), speed);
    return () => clearTimeout(t);
  }, [text, deleting, idx, words]);
  return <span className={className}>{text}<span className="animate-pulse text-jarvis-accent">|</span></span>;
}

/* ─── Animated counter ─── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / 40);
    const interval = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(interval); }
      else setCount(start);
    }, 30);
    return () => clearInterval(interval);
  }, [target]);
  return <>{count.toLocaleString()}{suffix}</>;
}

const inV = (d = 0) => ({
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay: d, ease: [0.25, 0.46, 0.45, 0.94] },
});

const sidebarItems = [
  { icon: MessageSquare, label: 'Chat', active: true },
  { icon: Bot, label: 'Agents' },
  { icon: Zap, label: 'Skills' },
  { icon: Globe, label: 'Channels' },
  { icon: Brain, label: 'Memory' },
  { icon: FileText, label: 'History' },
];

const features = [
  { icon: Mail, title: 'Handles your email', desc: 'Reads, drafts, and sends — you just approve. Like a real assistant.', accent: '#E23D28' },
  { icon: Calendar, title: 'Manages your calendar', desc: 'Schedules, reschedules, and reminds. Zero effort on your end.', accent: '#2AA5DC' },
  { icon: Search, title: 'Does your research', desc: 'Finds answers, compares options, summarizes entire pages for you.', accent: '#E23D28' },
  { icon: Brain, title: 'Remembers everything', desc: 'Context-aware persistent memory. It never forgets what matters.', accent: '#2AA5DC' },
  { icon: Shield, title: 'Always private', desc: 'Your data stays yours. Bring your own key for total control.', accent: '#E23D28' },
  { icon: Globe, title: 'Works everywhere', desc: 'Web, Telegram, API — your agent meets you wherever you are.', accent: '#2AA5DC' },
];

const steps = [
  { num: '01', title: 'Name your agent', desc: 'Give it a personality, a purpose, and a name. Takes 30 seconds.' },
  { num: '02', title: 'Choose your brain', desc: '50 free messages to start, or bring your own API key.' },
  { num: '03', title: 'Start chatting', desc: 'Your agent is live. Message it like a coworker.' },
];

const plans = [
  { name: 'Starter', price: '$9', period: '/mo', desc: 'Bring your own API key. Full platform.', badge: '', features: ['BYOK — use your own key', 'All AI models', 'Web + Telegram', 'Persistent memory', 'Agent skills & tools'], accent: 'border-white/[0.08]', btnClass: 'bg-white/[0.06] hover:bg-white/[0.1] text-white' },
  { name: 'Pro', price: '$19', period: '/mo', desc: "Don't have an API key? This one's for you.", badge: 'Popular', features: ['500K managed AI tokens', 'Everything in Starter', '15% credit discount', 'Priority support', 'Advanced analytics'], accent: 'border-jarvis-accent/40', btnClass: 'bg-jarvis-accent hover:bg-jarvis-accent-hover text-white' },
  { name: 'Team', price: '$39', period: '/mo', desc: 'For teams that want AI across the board.', badge: '', features: ['2M managed tokens', 'Up to 5 team seats', 'API access', '25% credit discount', 'Everything in Pro'], accent: 'border-jarvis-sea/30', btnClass: 'bg-jarvis-sea hover:bg-jarvis-sea-deep text-white' },
];

const faqs = [
  { q: 'Do I need to know anything technical?', a: 'Nope. If you can type a message, you can use Jarvis.md. No code, no setup, no jargon.' },
  { q: 'What does "bring your own key" mean?', a: 'Plug in your own OpenAI, Anthropic, or Google API key. You pay them directly — we provide the platform.' },
  { q: 'Can I try it for free?', a: 'Yes! 50 free AI messages. No credit card required.' },
  { q: "Starter vs Pro?", a: "Starter is for people with their own API key. Pro includes managed AI tokens so you don't need one." },
  { q: 'Does it work on Telegram?', a: 'Yes — one-click connect or bring your own Telegram bot. Your agent responds there too.' },
];

const modelLogos = ['Anthropic', 'OpenAI', 'Google', 'Moonshot', 'DeepSeek', 'Mistral'];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen bg-[#040408] overflow-hidden">
      {/* ═══ Ambient glow — bigger, more dramatic ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.08, 1] }} transition={{ duration: 8, repeat: Infinity }} className="absolute top-[-30%] left-[-5%] w-[1100px] h-[1100px] bg-[#E23D28]/[0.04] rounded-full blur-[350px]" />
        <motion.div animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }} transition={{ duration: 10, repeat: Infinity }} className="absolute top-[35%] right-[-15%] w-[900px] h-[900px] bg-[#2AA5DC]/[0.035] rounded-full blur-[300px]" />
        <motion.div animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-[-20%] left-[30%] w-[800px] h-[800px] bg-[#E23D28]/[0.025] rounded-full blur-[250px]" />
      </div>

      {/* Dot grid */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      {/* Gradient bar */}
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8 }} style={{ transformOrigin: 'left' }} className="gradient-bar w-full relative z-20" />

      {/* ═══ NAV ═══ */}
      <motion.nav initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="relative z-20 flex items-center justify-between max-w-[1320px] mx-auto px-8 py-6">
        <Link href="/" className="flex items-center gap-3 group">
          <motion.div whileHover={{ rotate: 10, scale: 1.1 }} className="w-10 h-10 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <LobsterIcon className="text-jarvis-accent" size={22} />
          </motion.div>
          <span className="text-[20px] font-extrabold tracking-[-0.03em] text-white">Jarvis.md</span>
        </Link>
        <div className="hidden md:flex items-center gap-10 text-[15px] font-medium text-white/40">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how" className="hover:text-white transition-colors">How It Works</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-[15px] font-medium text-white/50 hover:text-white transition-colors px-4 py-2.5">Login</Link>
          <Link href="/get-started" className="text-[15px] font-bold bg-jarvis-accent hover:bg-jarvis-accent-hover text-white px-6 py-3 rounded-2xl transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/25 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Get My AI Agent
          </Link>
        </div>
      </motion.nav>

      {/* ═══════════════════════════════════════════════
           HERO — MASSIVE TYPE, DRAMATIC GLOW
           ═══════════════════════════════════════════════ */}
      <section className="relative z-10 max-w-[1320px] mx-auto px-8 pt-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative rounded-[32px] border border-white/[0.07] bg-gradient-to-br from-white/[0.025] to-transparent overflow-hidden"
        >
          {/* Corner diamonds */}
          {['top-5 left-5', 'top-5 right-5', 'bottom-5 left-5', 'bottom-5 right-5'].map((pos) => (
            <div key={pos} className={`absolute ${pos} w-2.5 h-2.5 rotate-45 border border-white/[0.12]`} />
          ))}

          {/* Inner glow */}
          <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-jarvis-accent/[0.04] rounded-full blur-[200px] pointer-events-none" />

          <div className="flex min-h-[620px]">
            {/* Sidebar preview */}
            <div className="hidden lg:flex flex-col w-[220px] border-r border-white/[0.05] px-5 pt-10 pb-6 flex-shrink-0">
              <div className="flex items-center gap-2.5 mb-10 px-2">
                <div className="w-7 h-7 rounded-lg bg-jarvis-accent/20 flex items-center justify-center">
                  <LobsterIcon size={14} className="text-jarvis-accent" />
                </div>
                <span className="text-[13px] font-bold text-white/60">Jarvis.md</span>
              </div>
              <div className="space-y-1.5">
                {sidebarItems.map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.1 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium ${item.active ? 'bg-jarvis-accent/10 text-jarvis-accent' : 'text-white/25 hover:text-white/40'}`}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </motion.div>
                ))}
              </div>
              <div className="mt-auto pt-8 border-t border-white/[0.05]">
                <div className="px-2 text-[10px] text-white/15 font-medium uppercase tracking-wider">Powered by</div>
                <div className="px-2 mt-1 text-[12px] text-white/30 font-semibold">OpenClaw Engine</div>
              </div>
            </div>

            {/* Main hero content */}
            <div className="flex-1 flex flex-col lg:flex-row items-center gap-16 p-12 lg:px-20 lg:py-16">
              {/* Text — MASSIVE */}
              <div className="flex-1 max-w-[620px]">
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-jarvis-accent/20 bg-jarvis-accent/[0.06] mb-8">
                  <span className="w-2 h-2 rounded-full bg-jarvis-accent animate-pulse" />
                  <span className="text-[13px] font-bold text-jarvis-accent tracking-wide uppercase">AI Agents Platform</span>
                </motion.div>

                <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8 }}
                  className="text-hero-mobile sm:text-hero mb-6">
                  <span className="text-white">Your AI is</span><br />
                  <TypeWriter
                    words={['unstoppable.', 'always on.', 'everywhere.', 'yours.']}
                    className="bg-gradient-to-r from-jarvis-accent via-[#F06449] to-jarvis-sea bg-clip-text text-transparent"
                  />
                </motion.h1>

                <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                  className="text-[18px] sm:text-[20px] leading-[1.65] text-white/45 mb-10 max-w-[520px] font-medium">
                  Deploy your personal AI agent in 30 seconds. It handles email, schedules, research — while you focus on what matters.
                </motion.p>

                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="flex items-center gap-4 mb-12">
                  <Link href="/get-started" className="bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-bold text-[16px] px-8 py-4 rounded-2xl transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-jarvis-accent/30 flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    Start for Free
                  </Link>
                  <a href="#pricing" className="text-[15px] font-semibold text-white/35 hover:text-white/60 transition-colors flex items-center gap-2 px-5 py-4">
                    Explore Pricing
                    <ChevronRight className="w-4 h-4" />
                  </a>
                </motion.div>

                {/* Trust bar */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }} className="flex items-center gap-4 flex-wrap">
                  <span className="text-[11px] text-white/15 font-semibold uppercase tracking-[0.12em]">Works with</span>
                  <div className="flex items-center gap-5">
                    {modelLogos.map((name) => (
                      <span key={name} className="text-[12px] font-bold text-white/[0.12] hover:text-white/25 transition-colors">{name}</span>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Hero visual — BIGGER 3D portal */}
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 1 }}
                className="relative w-[340px] h-[340px] lg:w-[420px] lg:h-[420px] flex-shrink-0">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-jarvis-accent/25 via-transparent to-jarvis-sea/25 blur-[80px] animate-pulse" />
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-3 rounded-full border-2 border-jarvis-accent/[0.1]">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-jarvis-accent/50 shadow-lg shadow-jarvis-accent/30" />
                </motion.div>
                <motion.div animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-14 rounded-full border-2 border-jarvis-sea/[0.1]">
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-3 h-3 rounded-full bg-jarvis-sea/50 shadow-lg shadow-jarvis-sea/30" />
                </motion.div>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-24 rounded-full border border-white/[0.06]">
                  <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/20" />
                </motion.div>
                <div className="absolute inset-[30%] rounded-full bg-gradient-to-br from-jarvis-accent/15 via-[#040408] to-jarvis-sea/15 flex items-center justify-center">
                  <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 3.5, repeat: Infinity }}>
                    <LobsterIcon size={64} className="text-jarvis-accent/70" />
                  </motion.div>
                </div>
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-4 right-12 w-8 h-8 rounded-full bg-jarvis-accent/20 blur-md" />
                <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute bottom-12 left-4 w-6 h-6 rounded-full bg-jarvis-sea/25 blur-md" />
                <motion.div animate={{ x: [0, 6, 0] }} transition={{ duration: 3.5, repeat: Infinity }} className="absolute top-1/2 right-0 w-4 h-4 rounded-full bg-white/10 blur-sm" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Social proof counters */}
        <motion.div {...inV(0.3)} className="flex items-center justify-center gap-16 mt-14">
          {[
            { val: 6, suffix: '+', label: 'AI Models' },
            { val: 50, suffix: '', label: 'Free Messages' },
            { val: 30, suffix: 's', label: 'Setup Time' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-[3rem] sm:text-[3.5rem] font-black tracking-[-0.04em] text-white leading-none">
                <Counter target={s.val} suffix={s.suffix} />
              </div>
              <div className="text-[13px] font-semibold text-white/25 mt-2 uppercase tracking-[0.08em]">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <section className="relative z-10 border-y border-white/[0.04] py-5 overflow-hidden">
        <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ duration: 35, repeat: Infinity, ease: 'linear' }} className="flex items-center gap-3 w-max">
          {[...Array(2)].flatMap((_, j) =>
            ['Read emails', 'Draft replies', 'Schedule meetings', 'Do research', 'Summarize docs', 'Track expenses', 'Write social posts', 'Create reports', 'Find best prices', 'Plan your week', 'Take notes', 'Remind deadlines'].map((t, i) => (
              <span key={`${j}-${i}`} className="flex-shrink-0 text-[13px] text-white/20 whitespace-nowrap px-5 py-2 rounded-full border border-white/[0.04] bg-white/[0.015] font-semibold">{t}</span>
            ))
          )}
        </motion.div>
      </section>

      {/* ═══ FEATURES — BIG TITLES ═══ */}
      <section id="features" className="relative z-10 max-w-[1320px] mx-auto px-8 py-32">
        <motion.div {...inV()} className="text-center mb-20">
          <span className="text-[13px] font-bold text-jarvis-accent uppercase tracking-[0.14em] mb-4 block">What It Does</span>
          <h2 className="text-display-xl sm:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white leading-[1.05]">
            An AI agent that<br /><span className="bg-gradient-to-r from-jarvis-accent to-jarvis-sea bg-clip-text text-transparent">actually does things.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={f.title} {...inV(i * 0.06)} whileHover={{ y: -6, borderColor: f.accent + '30' }}
              className="group relative p-8 rounded-[20px] border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl mb-6 flex items-center justify-center" style={{ backgroundColor: f.accent + '12' }}>
                <f.icon className="w-7 h-7" style={{ color: f.accent }} />
              </div>
              <h3 className="text-[20px] font-bold text-white mb-2.5">{f.title}</h3>
              <p className="text-[15px] text-white/40 leading-[1.7]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS — BIG NUMBERS ═══ */}
      <section id="how" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[960px] mx-auto px-8 py-32">
          <motion.div {...inV()} className="text-center mb-20">
            <span className="text-[13px] font-bold text-jarvis-sea uppercase tracking-[0.14em] mb-4 block">How It Works</span>
            <h2 className="text-display-xl sm:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white">Three steps.<br />That&apos;s it.</h2>
          </motion.div>
          <div className="space-y-6">
            {steps.map((s, i) => (
              <motion.div key={s.num} {...inV(i * 0.1)}
                className="flex items-start gap-8 p-8 rounded-[20px] border border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] transition-all">
                <span className="text-[5rem] font-black tracking-[-0.05em] leading-none bg-gradient-to-b from-white/[0.1] to-transparent bg-clip-text text-transparent select-none">{s.num}</span>
                <div className="pt-4">
                  <h3 className="text-[22px] font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-[16px] text-white/40 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1060px] mx-auto px-8 py-32">
          <motion.div {...inV()} className="text-center mb-16">
            <h2 className="text-display-xl sm:text-[4rem] font-extrabold tracking-[-0.04em] text-white">Setting up AI<br />yourself?</h2>
            <p className="text-[18px] text-white/35 mt-4 font-medium">Compare the hard way vs. the Jarvis way.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div {...inV(0.05)} className="p-8 rounded-[20px] border border-white/[0.06] bg-white/[0.015]">
              <h3 className="text-[18px] font-bold text-white/40 mb-6">Traditional Setup</h3>
              {['Pick a model & provider', 'Get API keys', 'Write integration code', 'Build a frontend', 'Handle auth & billing', 'Deploy & maintain servers', 'Figure out memory & context'].map((t) => (
                <div key={t} className="flex items-center gap-3 py-3 border-b border-white/[0.03] last:border-0">
                  <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-white/20 text-[11px]">✕</div>
                  <span className="text-[15px] text-white/30">{t}</span>
                </div>
              ))}
            </motion.div>
            <motion.div {...inV(0.1)} className="p-8 rounded-[20px] border border-jarvis-accent/20 bg-jarvis-accent/[0.03]">
              <h3 className="text-[18px] font-bold text-jarvis-accent mb-6">With Jarvis.md</h3>
              {['Choose a name & personality', 'Pick your AI brain', 'Start chatting', 'Connect Telegram in 1 click', 'Auto billing & credits', 'We handle all the servers', 'Built-in persistent memory'].map((t) => (
                <div key={t} className="flex items-center gap-3 py-3 border-b border-jarvis-accent/[0.06] last:border-0">
                  <div className="w-6 h-6 rounded-full bg-jarvis-accent/15 flex items-center justify-center"><Check className="w-3.5 h-3.5 text-jarvis-accent" /></div>
                  <span className="text-[15px] text-white/65">{t}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ PRICING — HUGE PRICE TEXT ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1120px] mx-auto px-8 py-32">
          <motion.div {...inV()} className="text-center mb-16">
            <span className="text-[13px] font-bold text-jarvis-accent uppercase tracking-[0.14em] mb-4 block">Pricing</span>
            <h2 className="text-display-xl sm:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white">Simple, honest<br />pricing.</h2>
            <p className="text-[18px] text-white/35 mt-4 font-medium">Start free. Upgrade when you&apos;re ready.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((p, i) => (
              <motion.div key={p.name} {...inV(i * 0.08)} whileHover={{ y: -6 }}
                className={`relative p-8 rounded-[20px] border ${p.accent} bg-white/[0.015] hover:bg-white/[0.025] transition-all`}>
                {p.badge && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1.5 text-[11px] font-bold text-white rounded-full bg-jarvis-accent whitespace-nowrap">{p.badge}</div>}
                <h3 className="text-[20px] font-bold text-white mb-1">{p.name}</h3>
                <p className="text-[13px] text-white/30 mb-6">{p.desc}</p>
                <div className="flex items-baseline gap-1.5 mb-8">
                  <span className="text-[3.5rem] font-black tracking-[-0.04em] text-white leading-none">{p.price}</span>
                  <span className="text-[15px] text-white/25 font-medium">{p.period}</span>
                </div>
                <div className="space-y-3.5 mb-8">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <Check className="w-4 h-4 text-jarvis-accent flex-shrink-0" />
                      <span className="text-[14px] text-white/45">{f}</span>
                    </div>
                  ))}
                </div>
                <Link href="/get-started" className={`block w-full text-center py-3.5 rounded-xl text-[14px] font-bold transition-all ${p.btnClass}`}>Get Started</Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[750px] mx-auto px-8 py-32">
          <motion.div {...inV()} className="text-center mb-16">
            <h2 className="text-display-xl font-extrabold tracking-[-0.04em] text-white">Got questions?</h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <motion.div key={i} {...inV(i * 0.04)} className="border border-white/[0.06] rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left px-7 py-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <span className="text-[16px] font-bold text-white/75">{f.q}</span>
                  <ChevronRight className={`w-5 h-5 text-white/25 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <p className="px-7 pb-5 text-[15px] text-white/40 leading-[1.7]">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA — MASSIVE ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[900px] mx-auto px-8 py-32 text-center">
          <motion.div {...inV()}>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity }} className="mb-8 inline-flex">
              <LobsterIcon size={64} className="text-jarvis-accent/25" />
            </motion.div>
            <h2 className="text-[3.5rem] sm:text-hero font-extrabold tracking-[-0.04em] text-white mb-5 leading-[1.05]">
              Ready to meet<br />your AI agent?
            </h2>
            <p className="text-[18px] text-white/35 mb-10 max-w-[450px] mx-auto font-medium">50 free messages. No credit card. Set up in 30 seconds.</p>
            <Link href="/get-started" className="inline-flex items-center gap-3 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-bold text-[18px] px-10 py-5 rounded-2xl transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-jarvis-accent/30">
              <Sparkles className="w-5 h-5" />
              Get Started — It&apos;s Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1320px] mx-auto px-8 py-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LobsterIcon size={18} className="text-jarvis-accent/40" />
            <span className="text-[13px] text-white/15 font-semibold">&copy; 2026 Jarvis.md</span>
          </div>
          <div className="flex items-center gap-8 text-[13px] text-white/15 font-semibold">
            <a href="#" className="hover:text-white/30 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/30 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/30 transition-colors">Contact</a>
          </div>
        </div>
        <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} transition={{ duration: 0.8 }} style={{ transformOrigin: 'left' }} className="gradient-bar w-full" />
      </footer>
    </div>
  );
}
