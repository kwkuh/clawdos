'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowRight, Check, ChevronRight, Mail, Calendar, Search, Brain, Shield, Globe, Menu, X, ArrowUpRight } from 'lucide-react';
import { LobsterIcon } from '@/components/icons/lobster-icons';

/* ─── Smooth animations ─── */
const smooth = { type: 'spring' as const, stiffness: 80, damping: 18, mass: 1 };
const inV = (d = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { ...smooth, delay: d },
});

const features = [
  { icon: Mail, title: 'Email', desc: 'Reads, drafts, and sends on your behalf. You just approve.' },
  { icon: Calendar, title: 'Calendar', desc: 'Schedules, reschedules, and reminds. Never miss a thing.' },
  { icon: Search, title: 'Research', desc: 'Finds answers, compares options, summarizes pages.' },
  { icon: Brain, title: 'Memory', desc: 'Persistent memory that grows with every conversation.' },
  { icon: Shield, title: 'Private', desc: 'Your data stays yours. Bring your own key for full control.' },
  { icon: Globe, title: 'Everywhere', desc: 'Web, Telegram, API — meets you wherever you are.' },
];

const steps = [
  { n: '01', title: 'Name your agent', desc: 'Give it a personality and a purpose. Takes 30 seconds.' },
  { n: '02', title: 'Choose your brain', desc: '50 free messages included, or bring your own API key.' },
  { n: '03', title: 'Start chatting', desc: 'Your agent is live. Talk to it like you would a coworker.' },
];

const plans = [
  { name: 'Starter', price: '$9', desc: 'Bring your own API key.', features: ['BYOK — use your own key', 'All AI models', 'Web + Telegram', 'Persistent memory', 'Agent skills'], highlight: false },
  { name: 'Pro', price: '$19', desc: "We handle the AI for you.", badge: 'Popular', features: ['500K managed tokens', 'Everything in Starter', '15% credit discount', 'Priority support', 'Analytics dashboard'], highlight: true },
  { name: 'Team', price: '$39', desc: 'AI for the whole team.', features: ['2M managed tokens', 'Up to 5 seats', 'API access', '25% credit discount', 'Everything in Pro'], highlight: false },
];

const faqs = [
  { q: 'Do I need to know anything technical?', a: 'Not at all. If you can send a message, you can use Jarvis.md. No code, no config, nothing.' },
  { q: 'What does "bring your own key" mean?', a: 'You can use your own OpenAI, Anthropic, or Google API key. You pay them directly for usage — we provide the platform.' },
  { q: 'Can I try it for free?', a: 'Yes. Every new account gets 50 free AI messages. No credit card needed.' },
  { q: 'What\'s the difference between Starter and Pro?', a: 'Starter is for people who have their own API key. Pro includes managed AI tokens so you don\'t need one.' },
  { q: 'Does it work on Telegram?', a: 'Yes. Connect in one click, or bring your own Telegram bot token for full control.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0A0A0F] overflow-x-hidden selection:bg-jarvis-accent/20">
      {/* ═══ Atmospheric background — subtle, not glow-y ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1400px] h-[800px] bg-gradient-to-b from-[#E23D28]/[0.03] via-transparent to-transparent rounded-full blur-[200px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-[#2AA5DC]/[0.02] to-transparent rounded-full blur-[180px]" />
      </div>

      {/* ═══ NAV — glassmorphism on scroll ═══ */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
          scrolled
            ? 'bg-[#0A0A0F]/70 backdrop-blur-2xl border-b border-white/[0.04]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center">
              <LobsterIcon className="text-jarvis-accent" size={17} />
            </div>
            <span className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.02em] text-white/90">Jarvis.md</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-[13px] font-medium text-white/35">
            {['Features', 'How It Works', 'Pricing', 'FAQ'].map((l) => (
              <a key={l} href={`#${l.toLowerCase().replace(/\s+/g, '-').replace('how-it-works', 'how')}`}
                className="hover:text-white/70 transition-colors duration-500">{l}</a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="text-[13px] font-medium text-white/40 hover:text-white/70 transition-colors duration-300 px-3 py-2">Sign in</Link>
            <Link href="/get-started" className="text-[13px] font-semibold bg-white/[0.08] hover:bg-white/[0.12] border border-white/[0.08] text-white/90 px-5 py-2.5 rounded-full transition-all duration-500 hover:-translate-y-0.5">
              Get Started
            </Link>
          </div>

          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2 text-white/50">
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden overflow-hidden border-t border-white/[0.04] bg-[#0A0A0F]/95 backdrop-blur-2xl">
              <div className="px-5 py-4 space-y-1">
                {['Features', 'How It Works', 'Pricing', 'FAQ'].map((l) => (
                  <a key={l} href={`#${l.toLowerCase().replace(/\s+/g, '-').replace('how-it-works', 'how')}`}
                    onClick={() => setMobileMenu(false)}
                    className="block py-3 text-[15px] font-medium text-white/50">{l}</a>
                ))}
                <div className="pt-3 space-y-2">
                  <Link href="/login" onClick={() => setMobileMenu(false)} className="block text-center py-3 text-[14px] font-medium text-white/50 border border-white/[0.06] rounded-xl">Sign in</Link>
                  <Link href="/get-started" onClick={() => setMobileMenu(false)} className="block text-center py-3 text-[14px] font-semibold bg-jarvis-accent text-white rounded-xl">Get Started</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <div className="h-[60px] sm:h-[68px]" />

      {/* ═══ HERO — editorial serif, atmospheric, restrained ═══ */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 lg:pt-32 pb-20 sm:pb-28 lg:pb-36">
        <div className="max-w-[800px] mx-auto text-center">
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smooth, delay: 0.15 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] mb-8 sm:mb-10">
            <span className="w-1.5 h-1.5 rounded-full bg-jarvis-accent" />
            <span className="text-[11px] sm:text-[12px] font-medium text-white/40 tracking-wide">AI Agents Platform</span>
          </motion.div>

          {/* Headline — serif */}
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smooth, delay: 0.25 }}
            className="font-serif text-[2.8rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.5rem] leading-[1.02] tracking-[-0.03em] text-white/95 mb-5 sm:mb-6">
            An AI That<br />
            <span className="italic text-white/50">Remembers</span> You.
          </motion.h1>

          {/* Subtitle */}
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smooth, delay: 0.4 }}
            className="text-[15px] sm:text-[17px] lg:text-[18px] leading-[1.7] text-white/30 mb-10 sm:mb-12 max-w-[480px] mx-auto font-medium">
            Deploy your personal AI agent in 30 seconds. It handles email, schedules, and research — while you focus on what matters.
          </motion.p>

          {/* CTAs */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...smooth, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/get-started" className="w-full sm:w-auto bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-semibold text-[14px] sm:text-[15px] px-7 sm:px-8 py-3.5 sm:py-4 rounded-full transition-all duration-500 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/15 flex items-center justify-center gap-2.5">
              Get Started — It&apos;s Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#how" className="text-[13px] sm:text-[14px] font-medium text-white/30 hover:text-white/50 transition-colors duration-500 flex items-center gap-1.5 py-3">
              See how it works <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </motion.div>

          {/* Trust */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.7 }}
            className="mt-16 sm:mt-20 flex items-center justify-center gap-6 sm:gap-8">
            {['Anthropic', 'OpenAI', 'Google', 'Moonshot', 'DeepSeek'].map((n) => (
              <span key={n} className="text-[10px] sm:text-[11px] font-semibold text-white/[0.08] tracking-wide uppercase">{n}</span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ FEATURES — glass cards, restrained accents ═══ */}
      <section id="features" className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <motion.div {...inV()} className="text-center mb-12 sm:mb-16">
          <p className="text-[11px] sm:text-[12px] font-semibold text-jarvis-accent/70 uppercase tracking-[0.15em] mb-3 sm:mb-4">Capabilities</p>
          <h2 className="font-serif text-[2rem] sm:text-[2.8rem] lg:text-[3.5rem] leading-[1.08] tracking-[-0.02em] text-white/90">
            Everything you need,<br className="hidden sm:block" /><span className="italic text-white/40"> nothing you don&apos;t.</span>
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {features.map((f, i) => (
            <motion.div key={f.title} {...inV(i * 0.04)}
              className="group p-6 sm:p-7 rounded-2xl sm:rounded-[20px] bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] hover:border-white/[0.08] transition-all duration-700">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4 sm:mb-5 group-hover:border-jarvis-accent/20 transition-colors duration-700">
                <f.icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-white/30 group-hover:text-jarvis-accent/70 transition-colors duration-700" />
              </div>
              <h3 className="text-[15px] sm:text-[16px] font-semibold text-white/80 mb-1.5">{f.title}</h3>
              <p className="text-[13px] sm:text-[14px] text-white/25 leading-[1.65]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS — clean numbered steps ═══ */}
      <section id="how" className="relative z-10 max-w-[800px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <motion.div {...inV()} className="text-center mb-12 sm:mb-16">
          <p className="text-[11px] sm:text-[12px] font-semibold text-jarvis-sea/50 uppercase tracking-[0.15em] mb-3 sm:mb-4">How It Works</p>
          <h2 className="font-serif text-[2rem] sm:text-[2.8rem] lg:text-[3.5rem] leading-[1.08] tracking-[-0.02em] text-white/90">
            Three steps. <span className="italic text-white/40">That&apos;s it.</span>
          </h2>
        </motion.div>

        <div className="space-y-3 sm:space-y-4">
          {steps.map((s, i) => (
            <motion.div key={s.n} {...inV(i * 0.06)}
              className="flex items-start gap-5 sm:gap-6 p-5 sm:p-7 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.08] transition-all duration-700">
              <span className="text-[2.5rem] sm:text-[3rem] font-serif italic leading-none text-white/[0.06] select-none flex-shrink-0">{s.n}</span>
              <div className="pt-1 sm:pt-2">
                <h3 className="text-[16px] sm:text-[18px] font-semibold text-white/80 mb-1">{s.title}</h3>
                <p className="text-[13px] sm:text-[14px] text-white/25 leading-[1.65]">{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ COMPARISON — minimal, editorial ═══ */}
      <section className="relative z-10 max-w-[900px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <motion.div {...inV()} className="text-center mb-12 sm:mb-16">
          <h2 className="font-serif text-[2rem] sm:text-[2.8rem] lg:text-[3.2rem] leading-[1.08] tracking-[-0.02em] text-white/90">
            Skip <span className="italic text-white/40">the DevOps.</span>
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
          <motion.div {...inV(0.04)} className="p-6 sm:p-7 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
            <p className="text-[12px] font-semibold text-white/20 uppercase tracking-[0.1em] mb-5 sm:mb-6">Traditional Setup</p>
            {['Pick a model & provider', 'Get API keys', 'Write integration code', 'Build a frontend', 'Handle auth & billing', 'Deploy servers', 'Figure out memory'].map((t) => (
              <div key={t} className="flex items-center gap-2.5 py-2 sm:py-2.5 border-b border-white/[0.03] last:border-0">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                  <span className="text-[8px] sm:text-[9px] text-white/15">✕</span>
                </div>
                <span className="text-[13px] sm:text-[14px] text-white/20">{t}</span>
              </div>
            ))}
          </motion.div>

          <motion.div {...inV(0.08)} className="p-6 sm:p-7 rounded-2xl bg-jarvis-accent/[0.03] border border-jarvis-accent/[0.1]">
            <p className="text-[12px] font-semibold text-jarvis-accent/50 uppercase tracking-[0.1em] mb-5 sm:mb-6">With Jarvis.md</p>
            {['Choose a name', 'Pick your AI brain', 'Start chatting', 'Connect Telegram', 'Auto billing', 'We handle servers', 'Built-in memory'].map((t) => (
              <div key={t} className="flex items-center gap-2.5 py-2 sm:py-2.5 border-b border-jarvis-accent/[0.04] last:border-0">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-jarvis-accent/10 flex items-center justify-center flex-shrink-0">
                  <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-jarvis-accent/60" />
                </div>
                <span className="text-[13px] sm:text-[14px] text-white/50">{t}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ PRICING — clean, minimal borders ═══ */}
      <section id="pricing" className="relative z-10 max-w-[1000px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <motion.div {...inV()} className="text-center mb-12 sm:mb-16">
          <p className="text-[11px] sm:text-[12px] font-semibold text-jarvis-accent/70 uppercase tracking-[0.15em] mb-3 sm:mb-4">Pricing</p>
          <h2 className="font-serif text-[2rem] sm:text-[2.8rem] lg:text-[3.5rem] leading-[1.08] tracking-[-0.02em] text-white/90">
            Simple, <span className="italic text-white/40">honest</span> pricing.
          </h2>
          <p className="text-[14px] sm:text-[15px] text-white/25 mt-3 sm:mt-4">Start free. Upgrade when ready.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {plans.map((p, i) => (
            <motion.div key={p.name} {...inV(i * 0.05)}
              className={`relative p-6 sm:p-7 rounded-2xl transition-all duration-700 ${
                p.highlight
                  ? 'bg-jarvis-accent/[0.04] border border-jarvis-accent/[0.15] hover:border-jarvis-accent/[0.25]'
                  : 'bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.08]'
              } ${i === 1 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              {p.badge && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 text-[10px] font-semibold text-white rounded-full bg-jarvis-accent/80">{p.badge}</div>
              )}
              <h3 className="text-[15px] sm:text-[16px] font-semibold text-white/80 mb-0.5">{p.name}</h3>
              <p className="text-[12px] text-white/20 mb-5">{p.desc}</p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-[2.5rem] sm:text-[3rem] font-serif text-white/90 leading-none">{p.price}</span>
                <span className="text-[13px] text-white/20">/mo</span>
              </div>
              <div className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-7">
                {p.features.map((f) => (
                  <div key={f} className="flex items-center gap-2.5">
                    <Check className={`w-3.5 h-3.5 flex-shrink-0 ${p.highlight ? 'text-jarvis-accent/50' : 'text-white/15'}`} />
                    <span className="text-[12px] sm:text-[13px] text-white/30">{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/get-started" className={`block w-full text-center py-2.5 sm:py-3 rounded-full text-[13px] font-semibold transition-all duration-500 ${
                p.highlight
                  ? 'bg-jarvis-accent hover:bg-jarvis-accent-hover text-white'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-white/60'
              }`}>
                Get Started
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="relative z-10 max-w-[640px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <motion.div {...inV()} className="text-center mb-10 sm:mb-14">
          <h2 className="font-serif text-[1.8rem] sm:text-[2.5rem] lg:text-[3rem] leading-[1.08] tracking-[-0.02em] text-white/90">
            Questions?
          </h2>
        </motion.div>

        <div className="space-y-2">
          {faqs.map((f, i) => (
            <motion.div key={i} {...inV(i * 0.03)} className="border border-white/[0.05] rounded-xl sm:rounded-2xl overflow-hidden hover:border-white/[0.08] transition-colors duration-700">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full text-left px-5 sm:px-6 py-4 sm:py-4.5 flex items-center justify-between">
                <span className="text-[13px] sm:text-[14px] font-medium text-white/60 pr-4">{f.q}</span>
                <motion.div animate={{ rotate: openFaq === i ? 90 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
                  <ChevronRight className="w-4 h-4 text-white/15 flex-shrink-0" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="px-5 sm:px-6 pb-4 sm:pb-5 text-[12px] sm:text-[13px] text-white/25 leading-[1.7]">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ CTA — simple, editorial ═══ */}
      <section className="relative z-10 max-w-[700px] mx-auto px-5 sm:px-8 py-20 sm:py-28 text-center">
        <motion.div {...inV()}>
          <h2 className="font-serif text-[2rem] sm:text-[3rem] lg:text-[3.5rem] leading-[1.08] tracking-[-0.02em] text-white/90 mb-4 sm:mb-5">
            Ready to meet your<br /><span className="italic text-white/40">AI agent?</span>
          </h2>
          <p className="text-[14px] sm:text-[15px] text-white/25 mb-8 sm:mb-10 max-w-[360px] mx-auto">50 free messages. No credit card. Set up in 30 seconds.</p>
          <Link href="/get-started" className="inline-flex items-center gap-2.5 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-semibold text-[14px] sm:text-[15px] px-8 sm:px-9 py-3.5 sm:py-4 rounded-full transition-all duration-500 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-jarvis-accent/15">
            Get Started — It&apos;s Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* ═══ FOOTER — minimal ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LobsterIcon size={14} className="text-white/15" />
            <span className="text-[12px] text-white/10 font-medium">&copy; 2026 Jarvis.md</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-white/10 font-medium">
            <a href="#" className="hover:text-white/25 transition-colors duration-500">Privacy</a>
            <a href="#" className="hover:text-white/25 transition-colors duration-500">Terms</a>
            <a href="#" className="hover:text-white/25 transition-colors duration-500">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
