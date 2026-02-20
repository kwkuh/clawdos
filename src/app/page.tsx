'use client';

import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Check, X, Menu, ArrowRight } from 'lucide-react';
import { LobsterIcon } from '@/components/icons/lobster-icons';

/* ─── Animation helpers ─── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.25, 0.4, 0.25, 1] },
});

function Section({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section
      id={id}
      ref={ref}
      className={`relative z-10 ${className}`}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(32px)',
        transition: 'opacity 0.8s ease, transform 0.8s ease',
      }}
    >
      {children}
    </section>
  );
}

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = target;
    const dur = 1500;
    const inc = end / (dur / 16);
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}


/* ─── Animated nav logo ─── */
function AnimatedLogo() {
  const [phase, setPhase] = useState<'intro' | 'fade' | 'name'>('intro');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('fade'), 2000);
    const t2 = setTimeout(() => setPhase('name'), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <Link href="/" className="relative flex items-center group" style={{ minWidth: 120, height: 36 }}>
      {/* Phase 1: "Hey, I'm Jarvis." */}
      <span
        className="absolute left-0 top-1/2 -translate-y-1/2 text-[0.9375rem] text-white/60 whitespace-nowrap transition-all duration-400"
        style={{ opacity: phase === 'intro' ? 1 : 0, transform: `translateY(-50%) ${phase !== 'intro' ? 'translateX(-6px)' : 'translateX(0)'}`, pointerEvents: 'none' }}
      >
        Hey, I&#39;m{' '}
        <span className="text-white/90 font-medium" style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: 'italic' }}>Jarvis.</span>
      </span>

      {/* Phase 2: Large "Jarvis" */}
      <span
        className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap transition-all duration-500"
        style={{
          opacity: phase === 'name' ? 1 : 0,
          transform: `translateY(-50%) ${phase === 'name' ? 'translateX(0)' : 'translateX(8px)'}`,
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontSize: '1.625rem',
          fontWeight: 700,
          color: 'rgba(255,255,255,0.92)',
          letterSpacing: '-0.03em',
          lineHeight: 1,
          pointerEvents: 'none',
        }}
      >
        Jarvis
      </span>
    </Link>
  );
}

/* ─── Data ─── */
const capabilities = [
  { icon: '📧', title: 'Gmail Management', desc: 'Draft replies, send follow-ups, clean up threads — in your tone.' },
  { icon: '📅', title: 'Calendar Autopilot', desc: 'Schedule meetings, move events, set reminders in seconds.' },
  { icon: '🔍', title: 'Research & Summarize', desc: 'Find answers, compare options, summarize any page or PDF.' },
  { icon: '🧠', title: 'Persistent Memory', desc: 'Remembers your preferences, tasks, and context. Gets smarter over time.' },
  { icon: '🌐', title: 'Browser Control', desc: 'Complete web tasks on your behalf: click, fill, submit.' },
  { icon: '🔗', title: '100+ App Integrations', desc: 'Connect Gmail, GitHub, Slack, Notion, and 800+ more via Claw skills.' },
  { icon: '🔒', title: 'Privacy-First', desc: 'Your data stays yours. BYOK supported for full control.' },
  { icon: '💬', title: 'Web + Telegram', desc: 'Meets you wherever you are — browser or mobile.' },
  { icon: '⚡', title: 'Multi-Model Routing', desc: 'Claude, GPT, Gemini, Kimi — switch anytime. Jarvis picks the best molt.' },
];

const jarvisFeatures = [
  'Sign up and start chatting',
  'Guided 30-second setup',
  'Skills pre-installed',
  'Beautiful web + Telegram interface',
  'One-click Google sign-in',
  'Managed infrastructure',
  'Built-in memory & credit billing',
];
const diyFeatures = [
  'Install via terminal',
  'Configure services manually',
  'Download skills yourself',
  'CLI-based interface',
  'Complex auth setup',
  'Manage your own servers',
  'Figure out memory & billing',
];

const steps = [
  { num: '01', title: 'Name your Claw agent', desc: 'Give it a personality and a purpose. Takes 30 seconds.' },
  { num: '02', title: 'Choose your brain', desc: '50 free messages included. Or bring your own API key — full OpenClaw power either way.' },
  { num: '03', title: 'Start chatting', desc: 'Your Claw agent is live 24/7. Talk to it like you would a coworker.' },
];

const plans = [
  {
    name: 'Claw',
    price: 19,
    credit: '$19 credit included',
    badge: null,
    extras: [],
  },
  {
    name: 'Claw Pro',
    price: 49,
    credit: '$53.90 credit (10% bonus)',
    badge: 'POPULAR',
    extras: ['Priority queue', 'Email support'],
  },
  {
    name: 'Claw Team',
    price: 99,
    credit: '$118.80 credit (20% bonus)',
    badge: null,
    extras: ['Up to 5 seats', 'API access', 'Priority support'],
  },
];

const commonFeatures = [
  'All AI models (Claude, GPT, Gemini, Kimi)',
  'Persistent memory',
  'Web + Telegram',
  '800+ app integrations',
  'Agent skills & automation',
  'BYOK supported',
];

const faqs = [
  { q: 'What is Jarvis.md?', a: 'Jarvis.md is a managed OpenClaw platform that turns Clawdbot into a personal AI assistant anyone can use. No terminal, no config — just a beautiful web interface.' },
  { q: 'Is this the same as OpenClaw/Clawdbot?', a: 'Yes. Jarvis.md runs the full OpenClaw engine. Same multi-model routing, persistent memory, and skill orchestration. We just made it accessible.' },
  { q: 'How do credits work?', a: '1 credit = $1. Each message costs a fraction of a credit depending on the AI model. Sonnet ~$0.15/msg, GPT-4o ~$0.20/msg, Opus ~$0.80/msg. Dashboard shows your balance in real-time.' },
  { q: 'Can I bring my own API key?', a: 'Yes. BYOK is supported on all plans. Your key, your quota — platform handles routing and memory.' },
  { q: "What's the difference between plans?", a: 'All plans have identical features. The only difference is credit volume and bonus percentage. Pick what fits your usage.' },
  { q: 'What AI models are available?', a: 'Claude (Sonnet, Opus), GPT-4o, Gemini, Kimi K2.5, and more. Switch anytime — Jarvis handles multi-model routing and picks the best molt for each task.' },
  { q: 'Do I need technical skills?', a: 'If you can send a text message, you can use Jarvis.md. Setup takes 30 seconds.' },
  { q: 'What happens when credits run out?', a: 'Your agent pauses until you top up or your next billing cycle. No surprises, no overcharges.' },
];

/* ═══════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0A0A0F] overflow-x-hidden">

      {/* ═══ NAV ═══ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0A0A0F]/90 backdrop-blur-xl border-b border-white/[0.04]' : ''}`}>
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex items-center justify-between h-16 sm:h-20">
          <AnimatedLogo />
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'How It Works', 'Pricing', 'FAQ'].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, '-')}`} className="text-[0.875rem] text-white/40 hover:text-white/80 transition-colors duration-500">{l}</a>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="text-[0.875rem] text-white/50 hover:text-white/80 transition-colors duration-500 px-4 py-2">Sign in</Link>
            <Link href="/get-started" className="text-[0.875rem] font-medium text-white bg-jarvis-accent hover:bg-jarvis-accent-hover rounded-full px-5 py-2.5 transition-all duration-500">Get Started</Link>
          </div>
          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden text-white/60 hover:text-white/90 transition-colors">
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {mobileMenu && (
          <div className="md:hidden bg-[#0A0A0F]/95 backdrop-blur-xl border-b border-white/[0.04] px-5 pb-6">
            {['Features', 'How It Works', 'Pricing', 'FAQ'].map(l => (
              <a key={l} href={`#${l.toLowerCase().replace(/ /g, '-')}`} onClick={() => setMobileMenu(false)} className="block py-3 text-white/50 hover:text-white/80 transition-colors">{l}</a>
            ))}
            <div className="flex gap-3 pt-4">
              <Link href="/login" className="text-white/50 border border-white/10 rounded-full px-5 py-2.5 text-sm">Sign in</Link>
              <Link href="/get-started" className="text-white bg-jarvis-accent rounded-full px-5 py-2.5 text-sm font-medium">Get Started</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 text-center">
        {/* Ghost lobster background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <LobsterIcon size={400} className="text-white/[0.015] animate-pulse-soft" />
        </div>
        <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 bg-white/[0.05] border border-white/[0.08] rounded-full px-4 py-1.5 mb-8">
          <span className="text-sm">🦞</span>
          <span className="text-[0.8125rem] text-white/50">Powered by OpenClaw</span>
        </motion.div>
        <motion.h1 {...fadeUp(0.1)} className="font-serif text-hero-mobile lg:text-hero max-w-[900px] text-white/95 tracking-tight">
          Run OpenClaw Bot{' '}
          <br className="hidden sm:block" />
          in <em className="text-jarvis-accent">One Click.</em>
        </motion.h1>
        <motion.p {...fadeUp(0.2)} className="mt-6 sm:mt-8 text-body-lg sm:text-body-xl text-white/45 max-w-[600px] leading-relaxed">
          Full OpenClaw power — delivered through a beautiful native interface.
          <br className="hidden sm:block" />
          Same capabilities as classic Clawdbot. No terminal. No config files. Just start.
        </motion.p>
        <motion.div {...fadeUp(0.3)} className="flex flex-col sm:flex-row gap-3 mt-10">
          <Link href="/get-started" className="inline-flex items-center gap-2 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-medium rounded-full px-8 py-4 text-lg transition-all duration-500 hover:translate-y-[-2px]">
            Get Started — 50 Free Messages <ArrowRight size={18} />
          </Link>
          <a href="#how-it-works" className="inline-flex items-center gap-2 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/80 rounded-full px-8 py-4 text-lg transition-all duration-500">
            See How It Works
          </a>
        </motion.div>
        <motion.div {...fadeUp(0.5)} className="mt-16 flex flex-wrap justify-center gap-6 text-[0.8125rem] text-white/25">
          {['Anthropic', 'OpenAI', 'Google', 'Moonshot', 'DeepSeek', 'Mistral'].map(p => (
            <span key={p}>{p}</span>
          ))}
        </motion.div>
      </section>

      {/* ═══ SOCIAL PROOF ═══ */}
      <Section className="max-w-[1000px] mx-auto px-5 sm:px-8 py-24 sm:py-32 text-center">
        <h2 className="font-serif text-display-lg sm:text-display-xl lg:text-[4.5rem] lg:leading-[1.04] text-white/90 tracking-tight">
          People love OpenClaw.
          <br />
          Jarvis made it <em className="text-jarvis-accent">easier.</em>
        </h2>
        <p className="mt-6 text-body-lg text-white/40 max-w-[640px] mx-auto">
          The full Claw experience — persistent memory, molt upgrades, multi-model routing — wrapped in an interface anyone can use.
        </p>
      </Section>

      {/* ═══ COMPARISON ═══ */}
      <Section id="features" className="max-w-[1000px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <h2 className="font-serif text-display-md sm:text-display-lg lg:text-display-xl text-white/90 tracking-tight text-center mb-16">
          Skip the <em>DevOps.</em>
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Jarvis.md column */}
          <div className="bg-white/[0.03] border border-white/[0.06] border-l-2 border-l-jarvis-accent rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <LobsterIcon size={24} className="text-jarvis-accent" />
              <span className="text-lg font-semibold text-white/90">Jarvis.md</span>
            </div>
            <div className="space-y-4">
              {jarvisFeatures.map(f => (
                <div key={f} className="flex items-start gap-3">
                  <Check size={18} className="text-green-400 mt-0.5 shrink-0" />
                  <span className="text-body text-white/60">{f}</span>
                </div>
              ))}
            </div>
          </div>
          {/* OpenClaw DIY column */}
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-lg">🦞</span>
              <span className="text-lg font-semibold text-white/90">OpenClaw DIY</span>
            </div>
            <div className="space-y-4">
              {diyFeatures.map(f => (
                <div key={f} className="flex items-start gap-3">
                  <X size={18} className="text-red-400/60 mt-0.5 shrink-0" />
                  <span className="text-body text-white/35">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ═══ CAPABILITIES ═══ */}
      <Section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <h2 className="font-serif text-display-md sm:text-display-lg lg:text-display-xl text-white/90 tracking-tight text-center mb-4">
          Everything OpenClaw can do.
          <br />
          <em className="text-white/50">Nothing</em> you need to set up.
        </h2>
        <p className="text-body-lg text-white/35 text-center mb-16 max-w-[500px] mx-auto">
          Core skills come pre-installed. Add more from the marketplace.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((c, i) => (
            <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:bg-white/[0.05] transition-all duration-700">
              <span className="text-2xl block mb-3">{c.icon}</span>
              <h3 className="text-[1.0625rem] font-semibold text-white/85 mb-1.5">{c.title}</h3>
              <p className="text-body-sm text-white/40">{c.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ═══ HOW IT WORKS ═══ */}
      <Section id="how-it-works" className="max-w-[800px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <h2 className="font-serif text-display-md sm:text-display-lg lg:text-display-xl text-white/90 tracking-tight text-center mb-16">
          Three steps.
          <br />
          <em className="text-jarvis-accent">That&#39;s it.</em>
        </h2>
        <div className="space-y-12">
          {steps.map((s, i) => (
            <div key={i} className="flex gap-6 sm:gap-8 items-start">
              <span className="text-[5rem] font-serif font-bold text-white/[0.06] leading-none select-none shrink-0 -mt-3">{s.num}</span>
              <div>
                <h3 className="text-display-sm text-white/85 mb-2">{s.title}</h3>
                <p className="text-body-lg text-white/40">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ═══ FULL OPENCLAW POWER ═══ */}
      <Section className="max-w-[900px] mx-auto px-5 sm:px-8 py-24 sm:py-32 text-center">
        <h2 className="font-serif text-display-lg sm:text-[4rem] sm:leading-[1.04] lg:text-[4.5rem] lg:leading-[1.04] text-white/90 tracking-tight mb-8">
          Full OpenClaw Power.
          <br />
          <em className="text-jarvis-accent">Zero Setup.</em>
        </h2>
        <div className="text-body-xl text-white/50 max-w-[700px] mx-auto space-y-6 text-left sm:text-center">
          <p>
            Jarvis.md is a managed OpenClaw platform. Every Claw agent you deploy
            runs the same engine as classic Clawdbot — multi-model routing,
            persistent memory, skill orchestration, molt upgrades — all included.
          </p>
          <p>
            The difference? You don&#39;t touch a terminal. No Docker. No config files.
            No debugging WebSocket handshakes at 2 AM.
          </p>
          <p className="text-white/70 font-medium">
            Just sign up, name your agent, and let it work.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-8">
          <div>
            <div className="text-[3.5rem] sm:text-[4.5rem] font-serif font-bold text-white/90 leading-none tracking-tight">
              <CountUp target={6} suffix="+" />
            </div>
            <p className="text-body-sm text-white/35 mt-2">AI Models</p>
          </div>
          <div>
            <div className="text-[3.5rem] sm:text-[4.5rem] font-serif font-bold text-white/90 leading-none tracking-tight">
              <CountUp target={800} suffix="+" />
            </div>
            <p className="text-body-sm text-white/35 mt-2">Connected Apps</p>
          </div>
          <div>
            <div className="text-[3.5rem] sm:text-[4.5rem] font-serif font-bold text-white/90 leading-none tracking-tight">
              <CountUp target={30} suffix="s" />
            </div>
            <p className="text-body-sm text-white/35 mt-2">Setup Time</p>
          </div>
        </div>
      </Section>

      {/* ═══ PRICING ═══ */}
      <Section id="pricing" className="max-w-[1100px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <h2 className="font-serif text-display-md sm:text-display-lg lg:text-display-xl text-white/90 tracking-tight text-center mb-4">
          Simple, <em className="text-jarvis-accent">honest</em> pricing.
        </h2>
        <p className="text-body-lg text-white/40 text-center mb-16 max-w-[500px] mx-auto">
          All plans include every feature. Pick the credit volume that fits your usage.
        </p>
        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative bg-white/[0.03] border rounded-2xl p-8 transition-all duration-700 hover:translate-y-[-4px] ${
                plan.badge ? 'border-jarvis-accent/40 bg-white/[0.04]' : 'border-white/[0.06]'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-jarvis-accent text-white text-[0.6875rem] font-bold tracking-wider rounded-full px-4 py-1">
                  {plan.badge}
                </div>
              )}
              <h3 className="text-display-sm text-white/90 mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-[3rem] font-serif font-bold text-white/90">${plan.price}</span>
                <span className="text-body-sm text-white/35">/mo</span>
              </div>
              <p className="text-body-sm text-jarvis-accent/80 mb-6">{plan.credit}</p>
              <div className="space-y-3 mb-8">
                {[...commonFeatures, ...plan.extras].map((f, j) => (
                  <div key={j} className="flex items-start gap-2.5">
                    <Check size={15} className="text-white/25 mt-0.5 shrink-0" />
                    <span className="text-body-sm text-white/50">{f}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/get-started"
                className={`block w-full text-center rounded-full py-3 text-[0.9375rem] font-medium transition-all duration-500 ${
                  plan.badge
                    ? 'bg-jarvis-accent hover:bg-jarvis-accent-hover text-white'
                    : 'border border-white/10 hover:border-white/20 text-white/70 hover:text-white/90'
                }`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
        <p className="text-center text-body-sm text-white/30 mt-10 max-w-[600px] mx-auto">
          Credits = dollars. Your balance depletes per message based on the AI model used.
          Light models (~$0.02/msg) stretch further. Premium models (~$0.80/msg) burn faster. You choose.
        </p>
      </Section>

      {/* ═══ FAQ ═══ */}
      <Section id="faq" className="max-w-[640px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <h2 className="font-serif text-display-md sm:text-display-lg text-white/90 tracking-tight text-center mb-16">
          Questions? <em>Answers.</em>
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-white/[0.06] rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/[0.02] transition-colors duration-500"
              >
                <span className="text-body-lg text-white/75 font-medium pr-4">{faq.q}</span>
                <span className={`text-white/30 transition-transform duration-300 shrink-0 ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5">
                  <p className="text-body text-white/40 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ═══ FINAL CTA ═══ */}
      <Section className="max-w-[800px] mx-auto px-5 sm:px-8 py-24 sm:py-32 text-center">
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <LobsterIcon size={160} className="text-white/[0.03] animate-pulse-soft" />
          </div>
          <h2 className="relative font-serif text-display-lg sm:text-[4rem] sm:leading-[1.04] lg:text-[4.5rem] lg:leading-[1.04] text-white/90 tracking-tight">
            Ready to deploy your
            <br />
            <em className="text-jarvis-accent">Claw agent?</em>
          </h2>
          <p className="relative mt-6 text-body-xl text-white/40">
            50 free messages. No credit card. Full OpenClaw power.
          </p>
          <div className="relative mt-10">
            <Link href="/get-started" className="inline-flex items-center gap-2 bg-jarvis-accent hover:bg-jarvis-accent-hover text-white font-medium rounded-full px-10 py-4 text-lg transition-all duration-500 hover:translate-y-[-2px]">
              Get Started — It&#39;s Free <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </Section>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LobsterIcon size={20} className="text-jarvis-accent" />
            <span className="text-body-sm text-white/30">Jarvis.md — Powered by OpenClaw</span>
          </div>
          <div className="flex gap-6 text-body-sm text-white/25">
            <a href="#" className="hover:text-white/50 transition-colors duration-500">Privacy</a>
            <a href="#" className="hover:text-white/50 transition-colors duration-500">Terms</a>
            <a href="https://github.com/kwkuh" target="_blank" rel="noopener noreferrer" className="hover:text-white/50 transition-colors duration-500">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}