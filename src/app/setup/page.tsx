'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Server, Cpu, Brain, Wifi, Check, Loader2, AlertCircle } from 'lucide-react';
import { LobsterIcon } from '@/components/icons/lobster-icons';

const steps = [
  { icon: Server, label: 'Creating server instance', detail: 'Provisioning isolated container...' },
  { icon: Cpu, label: 'Installing AI runtime', detail: 'Setting up OpenClaw engine...' },
  { icon: Brain, label: 'Configuring agent persona', detail: 'Loading personality & skills...' },
  { icon: Wifi, label: 'Connecting channels', detail: 'Enabling web chat & API...' },
];

export default function SetupPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [agentName, setAgentName] = useState('');
  const [error, setError] = useState('');

  const provision = useCallback(async () => {
    try {
      // Start provisioning
      const res = await fetch('/api/provision', { method: 'POST' });
      const data = await res.json();

      if (data.status === 'already_running' || data.status === 'running') {
        // Fast-forward steps visually
        for (let i = 0; i <= 3; i++) {
          setCurrentStep(i);
          await new Promise(r => setTimeout(r, 400));
        }
        setStatus('ready');
        setTimeout(() => router.push('/chat'), 1500);
        return;
      }

      if (data.status === 'error') {
        setError(data.error || 'Failed to provision agent');
        setStatus('error');
        return;
      }

      // Poll for status
      let attempts = 0;
      const maxAttempts = 60;
      while (attempts < maxAttempts) {
        await new Promise(r => setTimeout(r, 2000));
        attempts++;

        // Advance visual steps based on time
        if (attempts >= 3 && currentStep < 1) setCurrentStep(1);
        if (attempts >= 8 && currentStep < 2) setCurrentStep(2);
        if (attempts >= 12 && currentStep < 3) setCurrentStep(3);

        const statusRes = await fetch('/api/provision');
        const statusData = await statusRes.json();

        if (statusData.status === 'running') {
          setCurrentStep(3);
          await new Promise(r => setTimeout(r, 500));
          setStatus('ready');
          setTimeout(() => router.push('/chat'), 1500);
          return;
        }
        if (statusData.status === 'error') {
          setError('Agent provisioning failed');
          setStatus('error');
          return;
        }
      }

      setError('Provisioning timed out');
      setStatus('error');
    } catch (err: any) {
      setError(err.message);
      setStatus('error');
    }
  }, [router]);

  useEffect(() => {
    // Get agent name
    fetch('/api/provision').then(r => r.json()).then(data => {
      if (data.agentName) setAgentName(data.agentName);
    }).catch(() => {});

    provision();
  }, [provision]);

  // Step advancement timer for visual feedback
  useEffect(() => {
    if (status !== 'loading') return;
    const timers = [
      setTimeout(() => setCurrentStep(s => Math.max(s, 1)), 5000),
      setTimeout(() => setCurrentStep(s => Math.max(s, 2)), 12000),
      setTimeout(() => setCurrentStep(s => Math.max(s, 3)), 20000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [status]);

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center px-5">
      {/* Atmospheric background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-clawdos-accent/[0.03] rounded-full blur-[200px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 18 }}
        className="relative z-10 w-full max-w-[440px]"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            animate={status === 'loading' ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ duration: 2, repeat: status === 'loading' ? Infinity : 0, ease: 'easeInOut' }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.08] mb-5"
          >
            <LobsterIcon size={32} className="text-clawdos-accent" />
          </motion.div>
          <h1 className="font-serif text-[1.8rem] text-white/90 mb-2">
            {status === 'ready' ? (
              <>{agentName || 'Your agent'} is ready!</>
            ) : status === 'error' ? (
              <>Something went wrong</>
            ) : (
              <>Setting up {agentName || 'your agent'}...</>
            )}
          </h1>
          <p className="text-[14px] text-white/30">
            {status === 'ready'
              ? 'Redirecting to chat...'
              : status === 'error'
              ? 'We couldn\'t set up your agent.'
              : 'Creating a dedicated server instance for you.'}
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-8">
          {steps.map((step, i) => {
            const isComplete = i < currentStep || status === 'ready';
            const isActive = i === currentStep && status === 'loading';
            const isPending = i > currentStep && status !== 'ready';

            return (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.3, type: 'spring', stiffness: 80, damping: 18 }}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-700 ${
                  isComplete
                    ? 'bg-clawdos-accent/[0.04] border-clawdos-accent/[0.15]'
                    : isActive
                    ? 'bg-white/[0.03] border-white/[0.1]'
                    : 'bg-white/[0.01] border-white/[0.04]'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-700 ${
                  isComplete
                    ? 'bg-clawdos-accent/20'
                    : isActive
                    ? 'bg-white/[0.06]'
                    : 'bg-white/[0.02]'
                }`}>
                  {isComplete ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
                      <Check className="w-4 h-4 text-clawdos-accent" />
                    </motion.div>
                  ) : isActive ? (
                    <Loader2 className="w-4 h-4 text-white/50 animate-spin" />
                  ) : (
                    <step.icon className="w-4 h-4 text-white/15" />
                  )}
                </div>
                <div>
                  <p className={`text-[13px] font-medium transition-colors duration-700 ${
                    isComplete ? 'text-white/70' : isActive ? 'text-white/60' : 'text-white/20'
                  }`}>{step.label}</p>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-[11px] text-white/25 mt-0.5"
                    >{step.detail}</motion.p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Error state */}
        {status === 'error' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <div className="flex items-center justify-center gap-2 text-red-400/70 text-[13px] mb-4">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
            <button
              onClick={() => { setStatus('loading'); setCurrentStep(0); setError(''); provision(); }}
              className="text-[13px] font-medium text-clawdos-accent hover:text-clawdos-accent-hover transition-colors"
            >
              Try again
            </button>
          </motion.div>
        )}

        {/* Progress bar */}
        {status === 'loading' && (
          <div className="w-full h-1 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-clawdos-accent/40 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${Math.min((currentStep + 1) * 25, 90)}%` }}
              transition={{ duration: 2, ease: 'easeOut' }}
            />
          </div>
        )}

        {/* Success state */}
        {status === 'ready' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-1 bg-clawdos-accent/20 rounded-full overflow-hidden">
            <div className="h-full w-full bg-clawdos-accent/60 rounded-full" />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
