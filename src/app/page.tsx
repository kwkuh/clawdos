'use client';
import { useSiteContent } from '@/hooks/use-site-content';

import {
  Shell, ArrowRight, Zap, Brain, Clock, Globe, BarChart3,
  MessageSquare, Cpu, Shield, Terminal, CheckCircle2
} from 'lucide-react';
import Link from 'next/link';

const defaultHero = {
  headline: 'Your AI Agent,\nAlways On.',
  subheadline: 'Jarvis.md gives you a personal AI that works 24/7 — handles emails, manages tasks, integrates your tools, and remembers everything.',
  cta_primary: 'Get Started',
  cta_secondary: 'See how it works',
};

const features = [
  { icon: Brain, title: 'Persistent Memory', desc: 'Your agent remembers context across every conversation — no re-explaining.' },
  { icon: Zap, title: 'Tool Integrations', desc: 'Connect 500+ apps. Your agent acts on Slack, Gmail, Notion, GitHub, and more.' },
  { icon: Clock, title: 'Scheduled Tasks', desc: 'Set recurring tasks, reminders, and automated workflows that run without you.' },
  { icon: Globe, title: 'Telegram & Web', desc: 'Chat on the web or via your own Telegram bot. Works wherever you are.' },
  { icon: BarChart3, title: 'Usage Insights', desc: 'Track spending, usage history, and auto top-up so your agent never stops.' },
  { icon: Shield, title: 'Private by Default', desc: 'Dedicated isolated workspace per user. No shared memory. Full data privacy.' },
];

const plans = [
  { name: 'Claw', price: '$19', credits: '$19 in AI credits', badge: null },
  { name: 'Pro', price: '$49', credits: '$49 in AI credits (+10% bonus)', badge: 'Popular' },
  { name: 'Team', price: '$99', credits: '$99 in AI credits (+20% bonus) · 5 seats', badge: null },
];

export default function HomePage() {
  const { hero } = useSiteContent(defaultHero);

  return (
    <div className="min-h-screen bg-jarvis-bg text-jarvis-text-primary noise">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 border-b border-white/[0.04] bg-jarvis-bg/80 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <Shell className="w-4.5 h-4.5 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-lg tracking-tight">Jarvis<span className="text-jarvis-accent">.md</span></span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-body-sm text-jarvis-text-secondary hover:text-white transition-colors px-4 py-2">Sign in</Link>
          <Link href="/get-started" className="btn-primary text-sm px-5 py-2.5 flex items-center gap-1.5">
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-6 text-center overflow-hidden">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-jarvis-accent/[0.04] rounded-full blur-[120px] pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-jarvis-text-secondary">Now in beta — limited seats</span>
          </div>
          <h1 className="text-display-lg text-gradient-subtle leading-[1.1] tracking-tight mb-6 whitespace-pre-line">
            {hero.headline}
          </h1>
          <p className="text-body text-jarvis-text-secondary max-w-xl mx-auto mb-10 leading-relaxed">
            {hero.subheadline}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/get-started" className="btn-primary text-base px-7 py-3.5 flex items-center gap-2">
              {hero.cta_primary} <ArrowRight size={18} />
            </Link>
            <Link href="#features" className="btn-secondary text-base px-7 py-3.5">{hero.cta_secondary}</Link>
          </div>
          <p className="text-micro text-jarvis-text-muted mt-5">Pay-as-you-go credits. Or bring your own API key — full OpenClaw power either way.</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-display-sm text-gradient-subtle mb-3">Everything you need. Nothing you don&apos;t.</h2>
          <p className="text-body text-jarvis-text-secondary">One agent, every tool, always running.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 hover:border-white/[0.10] transition-colors">
              <div className="w-10 h-10 rounded-xl bg-jarvis-accent/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-jarvis-accent" />
              </div>
              <h3 className="text-body font-semibold text-jarvis-text-primary mb-1.5">{title}</h3>
              <p className="text-body-sm text-jarvis-text-secondary leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-display-sm text-gradient-subtle mb-3">Simple credit pricing</h2>
          <p className="text-body text-jarvis-text-secondary">Same features on every plan — only the credit amount differs. Cancel anytime.</p>
        </div>
        <div className="space-y-3">
          {plans.map((plan) => (
            <div key={plan.name} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-jarvis-accent" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-jarvis-text-primary">{plan.name}</span>
                    {plan.badge && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-jarvis-accent/20 text-jarvis-accent uppercase tracking-widest">{plan.badge}</span>}
                  </div>
                  <div className="text-body-sm text-jarvis-text-muted mt-0.5">{plan.credits}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-jarvis-text-primary">{plan.price}<span className="text-sm font-normal text-jarvis-text-muted">/mo</span></div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 px-8 py-3.5">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-micro text-jarvis-text-muted mt-4">• Cancel anytime • Polar.sh secure checkout • No hidden fees</p>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-3xl mx-auto px-6 py-16 border-t border-white/[0.04]">
        <h2 className="text-display-sm text-gradient-subtle text-center mb-10">Up and running in minutes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Create your account', desc: 'Sign up and pick a plan. No trial — just direct access.' },
            { step: '02', title: 'Configure your agent', desc: 'Name it, set personality, connect tools. Takes 2 minutes.' },
            { step: '03', title: 'Chat anywhere', desc: 'Use the web app or your own Telegram bot. Agent is always on.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-jarvis-accent/10 border border-jarvis-accent/20 mb-4">
                <span className="text-jarvis-accent font-bold text-sm">{step}</span>
              </div>
              <h3 className="text-body font-semibold text-jarvis-text-primary mb-1.5">{title}</h3>
              <p className="text-body-sm text-jarvis-text-secondary">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="text-center py-20 px-6 border-t border-white/[0.04]">
        <h2 className="text-display-sm text-gradient-subtle mb-4">Ready to run on autopilot?</h2>
        <p className="text-body text-jarvis-text-secondary mb-8 max-w-md mx-auto">Start from $19/mo. Same features on every plan — just more credits as you grow.</p>
        <Link href="/get-started" className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-base">
          Get Started <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-10 px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Shell className="w-4 h-4 text-jarvis-accent" />
            <span className="text-body-sm font-medium">Jarvis<span className="text-jarvis-accent">.md</span></span>
          </div>
          <div className="flex items-center gap-6 text-body-sm text-jarvis-text-muted">
            <Link href="/get-started" className="hover:text-white transition-colors">Get Started</Link>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
          </div>
          <p className="text-micro text-jarvis-text-muted">© 2026 Jarvis.md. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
