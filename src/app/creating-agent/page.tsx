"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Shell, Check, Loader2 } from "lucide-react";
import Link from "next/link";

interface Step {
  id: string;
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { id: "identity", label: "Creating identity", description: "Setting up your agent's profile and credentials" },
  { id: "soul", label: "Writing SOUL.md", description: "Crafting your agent's personality and purpose" },
  { id: "openclaw", label: "Connecting to OpenClaw", description: "Initializing the AI runtime engine" },
  { id: "keys", label: "Registering keys", description: "Generating secure cryptographic keys" },
  { id: "ready", label: "Agent ready", description: "Your agent is online and waiting" },
];

type StepStatus = "pending" | "active" | "done" | "error";

export default function CreatingAgentPage() {
  const router = useRouter();
  const [stepStatuses, setStepStatuses] = useState<Record<string, StepStatus>>({
    identity: "pending",
    soul: "pending",
    openclaw: "pending",
    keys: "pending",
    ready: "pending",
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [agentName, setAgentName] = useState("your agent");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const stepTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pollCountRef = useRef(0);
  const stepsAdvancedRef = useRef(0);

  const advanceStep = (index: number) => {
    const stepId = STEPS[index]?.id;
    if (!stepId) return;
    setStepStatuses((prev) => ({ ...prev, [stepId]: "active" }));
    stepsAdvancedRef.current = index;
  };

  const completeStep = (index: number) => {
    const stepId = STEPS[index]?.id;
    if (!stepId) return;
    setStepStatuses((prev) => ({ ...prev, [stepId]: "done" }));
  };

  const markError = (index: number) => {
    const stepId = STEPS[index]?.id;
    if (!stepId) return;
    setStepStatuses((prev) => ({ ...prev, [stepId]: "error" }));
  };

  useEffect(() => {
    // Start the animated step progression immediately (visual feedback)
    // Steps 0-3 are driven by timers; step 4 is driven by real poll
    const stepDelays = [300, 1200, 2400, 3600];

    stepDelays.forEach((delay, i) => {
      setTimeout(() => {
        setCurrentStep(i);
        advanceStep(i);
      }, delay);
      setTimeout(() => {
        completeStep(i);
      }, delay + 900);
    });

    // Start polling agent status after 2s
    const startPoll = setTimeout(() => {
      intervalRef.current = setInterval(async () => {
        pollCountRef.current += 1;
        try {
          const res = await fetch("/api/agent/status");
          if (!res.ok) return;
          const data = await res.json();

          if (data.agentName) setAgentName(data.agentName);

          if (data.ready) {
            // Agent is ready  -  complete final step and redirect
            if (intervalRef.current) clearInterval(intervalRef.current);
            setCurrentStep(4);
            advanceStep(4);
            setTimeout(() => {
              completeStep(4);
              setTimeout(() => router.push("/chat"), 800);
            }, 600);
          } else if (pollCountRef.current > 30) {
            // Timeout after ~30s  -  go to chat anyway (agent may be starting)
            if (intervalRef.current) clearInterval(intervalRef.current);
            router.push("/chat");
          }
        } catch (_e) {
          // Silently retry
        }
      }, 1000);
    }, 2000);

    return () => {
      clearTimeout(startPoll);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [router]);

  const getStepIcon = (stepId: string) => {
    const status = stepStatuses[stepId];
    if (status === "done") {
      return (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-7 h-7 rounded-full bg-clawdos-accent/20 border border-clawdos-accent/40 flex items-center justify-center"
        >
          <Check className="w-3.5 h-3.5 text-clawdos-accent" />
        </motion.div>
      );
    }
    if (status === "active") {
      return (
        <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
          <Loader2 className="w-3.5 h-3.5 text-clawdos-text-secondary animate-spin" />
        </div>
      );
    }
    if (status === "error") {
      return (
        <div className="w-7 h-7 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <span className="text-red-400 text-xs">!</span>
        </div>
      );
    }
    return (
      <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
        <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-clawdos-bg flex flex-col items-center justify-center relative overflow-hidden noise">
      <div className="absolute top-[-30%] left-[-10%] w-[600px] h-[600px] bg-white/40 rounded-full blur-[200px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-clawdos-accent/[0.04] rounded-full blur-[160px]" />

      <div className="w-full max-w-[440px] mx-auto px-6 relative z-10">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-clawdos-accent/15 border border-clawdos-accent/25 flex items-center justify-center">
            <Shell className="w-4.5 h-4.5 text-clawdos-accent" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-clawdos-text-primary">
            ClawdOS<span className="text-clawdos-accent">.md</span>
          </span>
        </Link>

        {/* Header */}
        <div className="text-center mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-display-sm text-gradient-subtle mb-2"
          >
            Building {agentName}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-body-sm text-clawdos-text-secondary"
          >
            Your personal AI agent is coming online
          </motion.p>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((step, i) => {
            const status = stepStatuses[step.id];
            const isActive = status === "active";
            const isDone = status === "done";

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: status !== "pending" ? 1 : 0.35, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
                className={`flex items-center gap-3.5 p-3.5 rounded-xl border transition-all duration-300 ${
                  isActive
                    ? "bg-white/[0.04] border-white/15"
                    : isDone
                    ? "bg-clawdos-accent/[0.04] border-clawdos-accent/15"
                    : "bg-white/[0.02] border-white/5"
                }`}
              >
                {getStepIcon(step.id)}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium leading-tight ${
                    isDone ? "text-clawdos-accent" : isActive ? "text-clawdos-text-primary" : "text-clawdos-text-secondary"
                  }`}>
                    {step.label}
                  </p>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-xs text-clawdos-text-secondary mt-0.5 leading-snug"
                    >
                      {step.description}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="text-center text-xs text-clawdos-text-secondary mt-8"
        >
          Usually takes under 10 seconds
        </motion.p>
      </div>
    </div>
  );
}
