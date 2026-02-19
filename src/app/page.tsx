'use client';

import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Check, ChevronRight, Sparkles, Mail, Calendar, Search, Brain, Shield, Globe, MessageSquare, Bot, Zap, FileText, Menu, X } from 'lucide-react';
import { LobsterIcon } from '@/components/icons/lobster-icons';

/* ─── Smooth spring config ─── */
const smoothSpring = { type: 'spring', stiffness: 100, damping: 20, mass: 0.8 };
const gentleSpring = { type: 'spring', stiffness: 60, damping: 15, mass: 1 };
const snappySpring = { type: 'spring', stiffness: 200, damping: 25 };

/* ─── Typing animation ─── */
function TypeWriter({ words, className }: { words: string[]; className?: string }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const word = words[idx];
    const speed = deleting ? 35 : 70;
    if (!deleting && text === word) { setTimeout(() => setDeleting(true), 2400); return; }
    if (deleting && text === '') { setDeleting(false); setIdx((i) => (i + 1) % words.length); return; }
    const t = setTimeout(() => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)), speed);
    return () => clearTimeout(t);
  }, [text, deleting, idx, words]);
  return <span className={className}>{text}<motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="text-jarvis-accent">|</motion.span></span>;
}

/* ─── Animated counter with easeOut ─── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!started) return;
    let frame: number;
    const duration = 1200;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, started]);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } }, { threshold: 0.5 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── Scroll-triggered fade-up with spring ─── */
const inV = (d = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { ...smoothSpring, delay: d },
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
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* Scroll-aware nav */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Smooth scroll anchors */
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => { document.documentElement.style.scrollBehavior = ''; };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#040408] overflow-x-hidden">
      {/* ═══ Ambient glow ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.08, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-[30%] -left-[5%] w-[600px] sm:w-[900px] lg:w-[1100px] aspect-square bg-[#E23D28]/[0.04] rounded-full blur-[250px] sm:blur-[350px]" />
        <motion.div animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[35%] -right-[15%] w-[500px] sm:w-[700px] lg:w-[900px] aspect-square bg-[#2AA5DC]/[0.035] rounded-full blur-[200px] sm:blur-[300px]" />
        <motion.div animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-[20%] left-[30%] w-[400px] sm:w-[600px] lg:w-[800px] aspect-square bg-[#E23D28]/[0.025] rounded-full blur-[180px] sm:blur-[250px]" />
      </div>

      {/* Dot grid */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      {/* Gradient bar */}
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left' }} className="gradient-bar w-full relative z-30" />

      {/* ═══ NAV — sticky, blur on scroll, mobile hamburger ═══ */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...smoothSpring, delay: 0.15 }}
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-500 ${
          scrolled ? 'bg-[#040408]/80 backdrop-blur-xl border-b border-white/[0.04] shadow-lg shadow-black/20' : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group">
            <motion.div whileHover={{ rotate: 10, scale: 1.1 }} transition={snappySpring}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
              <LobsterIcon className="text-jarvis-accent" size={20} />
            </motion.div>
            <span className="text-[18px] sm:text-[20px] font-extrabold tracking-[-0.03em] text-white">Jarvis.md</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10 text-[15px] font-medium text-white/40">
            {['Features', 'How It Works', 'Pricing'].map((label) => (
              <a key={label} href={`#${label.toLowerCase().replace(/\s+/g, '-').replace('how-it-works', 'how')}`}
                className="hover:text-white transition-colors duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-jarvis-accent after:transition-all after:duration-300 hover:after:w-full">
                {label}
              </a>
            ))}
          </div>

          {/* Desktop buttons */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4">
            <Link href="/login" className="text-[14px] lg:text-[15px] font-medium text-white/50 hover:text-white transition-colors duration-300 px-3 lg:px-4 py-2.5">Login</Link>
            <Link href="/get-started" className="text-[13px] lg:text-[15px] font-bold bg-jarvis-accent hover:bg-jarvis-accent-hover text-white px-5 lg:px-6 py-2.5 lg:py-3 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/25 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span className="hidden lg:inline">Get My AI Agent</span>
              <span className="lg:hidden">Get Started</span>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2 text-white/60 hover:text-white transition-colors">
            {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden overflow-hidden border-t border-white/[0.06] bg-[#040408]/95 backdrop-blur-xl"
            >
              <div className="px-5 py-4 space-y-1">
                {['Features', 'How It Works', 'Pricing'].map((label) => (
                  <a key={label} href={`#${label.toLowerCase().replace(/\s+/g, '-').replace('how-it-works', 'how')}`}
                    onClick={() => setMobileMenu(false)}
                    className="block py-3 text-[16px] font-medium text-white/60 hover:text-white transition-colors">{label}</a>
                ))}
                <div className="pt-3 flex flex-col gap-2">
                  <Link href="/login" onClick={() => setMobileMenu(false)} className="text-center py-3 text-[15px] font-medium text-white/60 border border-white/[0.08] rounded-xl">Login</Link>
                  <Link href="/get-started" onClick={() => setMobileMenu(false)} className="text-center py-3 text-[15px] font-bold bg-jarvis-accent text-white rounded-xl flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" /> Get My AI Agent
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Nav spacer */}
      <div className="h-[64px] sm:h-[72px]" />

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-12 sm:pb-16 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...gentleSpring, delay: 0.1 }}
          className="relative rounded-[20px] sm:rounded-[28px] lg:rounded-[32px] border border-white/[0.07] bg-gradient-to-br from-white/[0.025] to-transparent overflow-hidden"
        >
          {/* Corner diamonds — hidden on mobile */}
          <div className="hidden sm:block">
            {['top-4 left-4 sm:top-5 sm:left-5', 'top-4 right-4 sm:top-5 sm:right-5', 'bottom-4 left-4 sm:bottom-5 sm:left-5', 'bottom-4 right-4 sm:bottom-5 sm:right-5'].map((pos) => (
              <div key={pos} className={`absolute ${pos} w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 border border-white/[0.12]`} />
            ))}
          </div>

          {/* Inner glow */}
          <div className="absolute top-0 left-1/4 w-[300px] sm:w-[450px] lg:w-[600px] h-[250px] sm:h-[350px] lg:h-[400px] bg-jarvis-accent/[0.04] rounded-full blur-[150px] sm:blur-[200px] pointer-events-none" />

          <div className="flex flex-col lg:flex-row min-h-0 lg:min-h-[580px]">
            {/* Sidebar preview — lg only */}
            <div className="hidden lg:flex flex-col w-[200px] xl:w-[220px] border-r border-white/[0.05] px-4 xl:px-5 pt-10 pb-6 flex-shrink-0">
              <div className="flex items-center gap-2.5 mb-8 xl:mb-10 px-2">
                <div className="w-7 h-7 rounded-lg bg-jarvis-accent/20 flex items-center justify-center">
                  <LobsterIcon size={14} className="text-jarvis-accent" />
                </div>
                <span className="text-[13px] font-bold text-white/60">Jarvis.md</span>
              </div>
              <div className="space-y-1">
                {sidebarItems.map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ ...smoothSpring, delay: 0.5 + i * 0.08 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors duration-300 ${item.active ? 'bg-jarvis-accent/10 text-jarvis-accent' : 'text-white/25 hover:text-white/40'}`}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </motion.div>
                ))}
              </div>
              <div className="mt-auto pt-6 border-t border-white/[0.05]">
                <div className="px-2 text-[10px] text-white/15 font-medium uppercase tracking-wider">Powered by</div>
                <div className="px-2 mt-1 text-[12px] text-white/30 font-semibold">OpenClaw Engine</div>
              </div>
            </div>

            {/* Main hero */}
            <div className="flex-1 flex flex-col lg:flex-row items-center gap-8 sm:gap-10 lg:gap-14 xl:gap-16 p-6 sm:p-10 lg:px-16 xl:px-20 lg:py-14 xl:py-16">
              {/* Text */}
              <div className="flex-1 w-full lg:max-w-[580px] xl:max-w-[620px] text-center lg:text-left">
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smoothSpring, delay: 0.25 }}
                  className="inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-jarvis-accent/20 bg-jarvis-accent/[0.06] mb-5 sm:mb-6 lg:mb-8">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-jarvis-accent animate-pulse" />
                  <span className="text-[11px] sm:text-[13px] font-bold text-jarvis-accent tracking-wide uppercase">AI Agents Platform</span>
                </motion.div>

                <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ ...gentleSpring, delay: 0.35 }}
                  className="text-[2.5rem] sm:text-[3.5rem] md:text-hero-mobile lg:text-[4.5rem] xl:text-hero font-extrabold tracking-[-0.04em] leading-[1.05] mb-4 sm:mb-5 lg:mb-6">
                  <span className="text-white">Your AI is</span><br />
                  <TypeWriter
                    words={['unstoppable.', 'always on.', 'everywhere.', 'yours.']}
                    className="bg-gradient-to-r from-jarvis-accent via-[#F06449] to-jarvis-sea bg-clip-text text-transparent"
                  />
                </motion.h1>

                <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smoothSpring, delay: 0.5 }}
                  className="text-[15px] sm:text-[17px] lg:text-[18px] xl:text-[20px] leading-[1.65] text-white/45 mb-7 sm:mb-8 lg:mb-10 max-w-[460px] lg:max-w-[520px] mx-auto lg:mx-0 font-medium">
                  Deploy your personal AI agent in 30 seconds. It handles email, schedules, research — while you focus on what matters.
                </motion.p>

                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smoothSpring, delay: 0.6 }}
                  className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-8 sm:mb-10 lg:mb-12 justify-center lg:justify-start">
                  <Link href="/get-started" className="w-full sm:w-auto bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-bold text-[15px] sm:text-[16px] px-7 sm:px-8 py-3.5 sm:py-4 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-jarvis-accent/30 flex items-center justify-center gap-2.5 sm:gap-3">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                    Start for Free
                  </Link>
                  <a href="#pricing" className="text-[14px] sm:text-[15px] font-semibold text-white/35 hover:text-white/60 transition-colors duration-300 flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-3 sm:py-4">
                    Explore Pricing <ChevronRight className="w-4 h-4" />
                  </a>
                </motion.div>

                {/* Trust bar */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.8 }}
                  className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center lg:justify-start">
                  <span className="text-[10px] sm:text-[11px] text-white/15 font-semibold uppercase tracking-[0.12em]">Works with</span>
                  <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 flex-wrap justify-center">
                    {modelLogos.map((name) => (
                      <span key={name} className="text-[10px] sm:text-[12px] font-bold text-white/[0.12] hover:text-white/25 transition-colors duration-300">{name}</span>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* 3D Portal — responsive sizes, hidden on very small */}
              <motion.div initial={{ opacity: 0, scale: 0.75 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...gentleSpring, delay: 0.4 }}
                className="relative w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] lg:w-[360px] lg:h-[360px] xl:w-[420px] xl:h-[420px] flex-shrink-0 hidden sm:flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-jarvis-accent/25 via-transparent to-jarvis-sea/25 blur-[60px] sm:blur-[80px]" />
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 sm:inset-3 rounded-full border-2 border-jarvis-accent/[0.1]">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-jarvis-accent/50 shadow-lg shadow-jarvis-accent/30" />
                </motion.div>
                <motion.div animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-8 sm:inset-10 lg:inset-14 rounded-full border-2 border-jarvis-sea/[0.1]">
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-jarvis-sea/50 shadow-lg shadow-jarvis-sea/30" />
                </motion.div>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-16 sm:inset-20 lg:inset-24 rounded-full border border-white/[0.06]">
                  <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white/20" />
                </motion.div>
                <div className="absolute inset-[30%] rounded-full bg-gradient-to-br from-jarvis-accent/15 via-[#040408] to-jarvis-sea/15 flex items-center justify-center">
                  <motion.div animate={{ scale: [1, 1.12, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}>
                    <LobsterIcon size={40} className="text-jarvis-accent/70 sm:hidden" />
                    <LobsterIcon size={52} className="text-jarvis-accent/70 hidden sm:block lg:hidden" />
                    <LobsterIcon size={64} className="text-jarvis-accent/70 hidden lg:block" />
                  </motion.div>
                </div>
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-3 sm:top-4 right-8 sm:right-12 w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-jarvis-accent/20 blur-md" />
                <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute bottom-8 sm:bottom-12 left-3 sm:left-4 w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-jarvis-sea/25 blur-md" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div {...inV(0.2)} className="flex items-center justify-center gap-8 sm:gap-12 lg:gap-16 mt-10 sm:mt-14">
          {[
            { val: 6, suffix: '+', label: 'AI Models' },
            { val: 50, suffix: '', label: 'Free Messages' },
            { val: 30, suffix: 's', label: 'Setup Time' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-[2rem] sm:text-[2.5rem] lg:text-[3.5rem] font-black tracking-[-0.04em] text-white leading-none">
                <Counter target={s.val} suffix={s.suffix} />
              </div>
              <div className="text-[10px] sm:text-[11px] lg:text-[13px] font-semibold text-white/25 mt-1.5 sm:mt-2 uppercase tracking-[0.08em]">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <section className="relative z-10 border-y border-white/[0.04] py-4 sm:py-5 overflow-hidden">
        <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ duration: 35, repeat: Infinity, ease: 'linear' }} className="flex items-center gap-2.5 sm:gap-3 w-max">
          {[...Array(2)].flatMap((_, j) =>
            ['Read emails', 'Draft replies', 'Schedule meetings', 'Do research', 'Summarize docs', 'Track expenses', 'Write social posts', 'Create reports', 'Find best prices', 'Plan your week', 'Take notes', 'Remind deadlines'].map((t, i) => (
              <span key={`${j}-${i}`} className="flex-shrink-0 text-[11px] sm:text-[13px] text-white/20 whitespace-nowrap px-3 sm:px-5 py-1.5 sm:py-2 rounded-full border border-white/[0.04] bg-white/[0.015] font-semibold">{t}</span>
            ))
          )}
        </motion.div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
        <motion.div {...inV()} className="text-center mb-12 sm:mb-16 lg:mb-20">
          <span className="text-[11px] sm:text-[13px] font-bold text-jarvis-accent uppercase tracking-[0.14em] mb-3 sm:mb-4 block">What It Does</span>
          <h2 className="text-[2rem] sm:text-[3rem] lg:text-display-xl xl:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white leading-[1.08]">
            An AI agent that<br /><span className="bg-gradient-to-r from-jarvis-accent to-jarvis-sea bg-clip-text text-transparent">actually does things.</span>
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {features.map((f, i) => (
            <motion.div key={f.title} {...inV(i * 0.05)}
              whileHover={{ y: -6, transition: { ...snappySpring } }}
              className="group relative p-6 sm:p-7 lg:p-8 rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-500">
              <div className="w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl mb-4 sm:mb-5 lg:mb-6 flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                style={{ backgroundColor: f.accent + '12' }}>
                <f.icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 transition-all duration-500" style={{ color: f.accent }} />
              </div>
              <h3 className="text-[17px] sm:text-[18px] lg:text-[20px] font-bold text-white mb-2 sm:mb-2.5">{f.title}</h3>
              <p className="text-[13px] sm:text-[14px] lg:text-[15px] text-white/40 leading-[1.7]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <motion.div {...inV()} className="text-center mb-12 sm:mb-16 lg:mb-20">
            <span className="text-[11px] sm:text-[13px] font-bold text-jarvis-sea uppercase tracking-[0.14em] mb-3 sm:mb-4 block">How It Works</span>
            <h2 className="text-[2rem] sm:text-[3rem] lg:text-display-xl xl:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white leading-[1.08]">Three steps.<br />That&apos;s it.</h2>
          </motion.div>
          <div className="space-y-4 sm:space-y-5 lg:space-y-6">
            {steps.map((s, i) => (
              <motion.div key={s.num} {...inV(i * 0.08)}
                className="flex items-start gap-4 sm:gap-6 lg:gap-8 p-5 sm:p-6 lg:p-8 rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] transition-all duration-500">
                <span className="text-[3rem] sm:text-[4rem] lg:text-[5rem] font-black tracking-[-0.05em] leading-none bg-gradient-to-b from-white/[0.1] to-transparent bg-clip-text text-transparent select-none flex-shrink-0">{s.num}</span>
                <div className="pt-1 sm:pt-2 lg:pt-4">
                  <h3 className="text-[18px] sm:text-[20px] lg:text-[22px] font-bold text-white mb-1.5 sm:mb-2">{s.title}</h3>
                  <p className="text-[14px] sm:text-[15px] lg:text-[16px] text-white/40 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ COMPARISON ═══ */}
      <section className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <motion.div {...inV()} className="text-center mb-10 sm:mb-14 lg:mb-16">
            <h2 className="text-[1.8rem] sm:text-[2.5rem] lg:text-display-xl xl:text-[4rem] font-extrabold tracking-[-0.04em] text-white leading-[1.08]">Setting up AI<br />yourself?</h2>
            <p className="text-[14px] sm:text-[16px] lg:text-[18px] text-white/35 mt-3 sm:mt-4 font-medium">Compare the hard way vs. the Jarvis way.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
            <motion.div {...inV(0.05)} className="p-5 sm:p-6 lg:p-8 rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-white/[0.06] bg-white/[0.015]">
              <h3 className="text-[16px] sm:text-[17px] lg:text-[18px] font-bold text-white/40 mb-4 sm:mb-5 lg:mb-6">Traditional Setup</h3>
              {['Pick a model & provider', 'Get API keys', 'Write integration code', 'Build a frontend', 'Handle auth & billing', 'Deploy & maintain servers', 'Figure out memory & context'].map((t) => (
                <div key={t} className="flex items-center gap-2.5 sm:gap-3 py-2.5 sm:py-3 border-b border-white/[0.03] last:border-0">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-white/10 flex items-center justify-center text-white/20 text-[10px] sm:text-[11px] flex-shrink-0">✕</div>
                  <span className="text-[13px] sm:text-[14px] lg:text-[15px] text-white/30">{t}</span>
                </div>
              ))}
            </motion.div>
            <motion.div {...inV(0.1)} className="p-5 sm:p-6 lg:p-8 rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-jarvis-accent/20 bg-jarvis-accent/[0.03]">
              <h3 className="text-[16px] sm:text-[17px] lg:text-[18px] font-bold text-jarvis-accent mb-4 sm:mb-5 lg:mb-6">With Jarvis.md</h3>
              {['Choose a name & personality', 'Pick your AI brain', 'Start chatting', 'Connect Telegram in 1 click', 'Auto billing & credits', 'We handle all the servers', 'Built-in persistent memory'].map((t) => (
                <div key={t} className="flex items-center gap-2.5 sm:gap-3 py-2.5 sm:py-3 border-b border-jarvis-accent/[0.06] last:border-0">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-jarvis-accent/15 flex items-center justify-center flex-shrink-0"><Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-jarvis-accent" /></div>
                  <span className="text-[13px] sm:text-[14px] lg:text-[15px] text-white/65">{t}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <motion.div {...inV()} className="text-center mb-10 sm:mb-14 lg:mb-16">
            <span className="text-[11px] sm:text-[13px] font-bold text-jarvis-accent uppercase tracking-[0.14em] mb-3 sm:mb-4 block">Pricing</span>
            <h2 className="text-[2rem] sm:text-[3rem] lg:text-display-xl xl:text-[4.5rem] font-extrabold tracking-[-0.04em] text-white leading-[1.08]">Simple, honest<br />pricing.</h2>
            <p className="text-[14px] sm:text-[16px] lg:text-[18px] text-white/35 mt-3 sm:mt-4 font-medium">Start free. Upgrade when you&apos;re ready.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {plans.map((p, i) => (
              <motion.div key={p.name} {...inV(i * 0.06)}
                whileHover={{ y: -6, transition: { ...snappySpring } }}
                className={`relative p-6 sm:p-7 lg:p-8 rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border ${p.accent} bg-white/[0.015] hover:bg-white/[0.025] transition-all duration-500 ${i === 1 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
                {p.badge && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 sm:px-4 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold text-white rounded-full bg-jarvis-accent whitespace-nowrap">{p.badge}</div>}
                <h3 className="text-[18px] sm:text-[19px] lg:text-[20px] font-bold text-white mb-1">{p.name}</h3>
                <p className="text-[12px] sm:text-[13px] text-white/30 mb-4 sm:mb-5 lg:mb-6">{p.desc}</p>
                <div className="flex items-baseline gap-1 sm:gap-1.5 mb-6 sm:mb-7 lg:mb-8">
                  <span className="text-[2.5rem] sm:text-[3rem] lg:text-[3.5rem] font-black tracking-[-0.04em] text-white leading-none">{p.price}</span>
                  <span className="text-[13px] sm:text-[14px] lg:text-[15px] text-white/25 font-medium">{p.period}</span>
                </div>
                <div className="space-y-2.5 sm:space-y-3 lg:space-y-3.5 mb-6 sm:mb-7 lg:mb-8">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5 sm:gap-3">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-jarvis-accent flex-shrink-0" />
                      <span className="text-[12px] sm:text-[13px] lg:text-[14px] text-white/45">{f}</span>
                    </div>
                  ))}
                </div>
                <Link href="/get-started" className={`block w-full text-center py-3 sm:py-3.5 rounded-xl text-[13px] sm:text-[14px] font-bold transition-all duration-300 ${p.btnClass}`}>Get Started</Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[750px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <motion.div {...inV()} className="text-center mb-10 sm:mb-14 lg:mb-16">
            <h2 className="text-[2rem] sm:text-[2.5rem] lg:text-display-xl font-extrabold tracking-[-0.04em] text-white">Got questions?</h2>
          </motion.div>
          <div className="space-y-2 sm:space-y-3">
            {faqs.map((f, i) => (
              <motion.div key={i} {...inV(i * 0.03)} className="border border-white/[0.06] rounded-xl sm:rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 sm:px-6 lg:px-7 py-4 sm:py-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors duration-300">
                  <span className="text-[14px] sm:text-[15px] lg:text-[16px] font-bold text-white/75 pr-4">{f.q}</span>
                  <motion.div animate={{ rotate: openFaq === i ? 90 : 0 }} transition={{ ...snappySpring }}>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-white/25 flex-shrink-0" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-6 lg:px-7 pb-4 sm:pb-5 text-[13px] sm:text-[14px] lg:text-[15px] text-white/40 leading-[1.7]">{f.a}</p>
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
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32 text-center">
          <motion.div {...inV()}>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} className="mb-6 sm:mb-8 inline-flex">
              <LobsterIcon size={48} className="text-jarvis-accent/25 sm:hidden" />
              <LobsterIcon size={64} className="text-jarvis-accent/25 hidden sm:block" />
            </motion.div>
            <h2 className="text-[2rem] sm:text-[3rem] lg:text-[3.5rem] xl:text-hero font-extrabold tracking-[-0.04em] text-white mb-4 sm:mb-5 leading-[1.08]">
              Ready to meet<br />your AI agent?
            </h2>
            <p className="text-[14px] sm:text-[16px] lg:text-[18px] text-white/35 mb-8 sm:mb-10 max-w-[400px] sm:max-w-[450px] mx-auto font-medium">50 free messages. No credit card. Set up in 30 seconds.</p>
            <Link href="/get-started" className="inline-flex items-center gap-2.5 sm:gap-3 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-bold text-[15px] sm:text-[17px] lg:text-[18px] px-7 sm:px-9 lg:px-10 py-4 sm:py-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-jarvis-accent/30">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              Get Started — It&apos;s Free
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LobsterIcon size={18} className="text-jarvis-accent/40" />
            <span className="text-[12px] sm:text-[13px] text-white/15 font-semibold">&copy; 2026 Jarvis.md</span>
          </div>
          <div className="flex items-center gap-6 sm:gap-8 text-[12px] sm:text-[13px] text-white/15 font-semibold">
            <a href="#" className="hover:text-white/30 transition-colors duration-300">Privacy</a>
            <a href="#" className="hover:text-white/30 transition-colors duration-300">Terms</a>
            <a href="#" className="hover:text-white/30 transition-colors duration-300">Contact</a>
          </div>
        </div>
        <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'left' }} className="gradient-bar w-full" />
      </footer>
    </div>
  );
}
