"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Shell, ArrowRight, ArrowLeft, Sparkles, Bot, Briefcase, MessageSquare, Code, Brain, Palette, Rocket, Heart, Zap, GraduationCap, ShieldCheck, Coffee } from "lucide-react";

const personalities = [
  { id: "friendly", name: "Friendly & Warm", desc: "Casual, approachable, like chatting with a smart friend", icon: Heart, color: "text-pink-400" },
  { id: "professional", name: "Professional", desc: "Focused, efficient, straight to the point", icon: Briefcase, color: "text-blue-400" },
  { id: "creative", name: "Creative & Playful", desc: "Imaginative, witty, thinks outside the box", icon: Palette, color: "text-purple-400" },
  { id: "technical", name: "Technical Expert", desc: "Precise, detailed, data-driven responses", icon: Code, color: "text-emerald-400" },
  { id: "mentor", name: "Mentor & Coach", desc: "Encouraging, patient, helps you grow", icon: GraduationCap, color: "text-amber-400" },
  { id: "assistant", name: "Executive Assistant", desc: "Organized, proactive, anticipates your needs", icon: ShieldCheck, color: "text-cyan-400" },
];

const useCases = [
  { id: "coding", name: "Coding & Development", desc: "Write, debug, and review code", icon: Code },
  { id: "writing", name: "Writing & Content", desc: "Draft emails, articles, copy", icon: MessageSquare },
  { id: "research", name: "Research & Analysis", desc: "Deep dives, summaries, comparisons", icon: Brain },
  { id: "business", name: "Business & Strategy", desc: "Planning, decisions, workflows", icon: Briefcase },
  { id: "creative", name: "Creative Projects", desc: "Brainstorm, design, ideate", icon: Palette },
  { id: "learning", name: "Learning & Education", desc: "Explain concepts, tutoring", icon: GraduationCap },
  { id: "productivity", name: "Productivity", desc: "Tasks, schedules, automation", icon: Zap },
  { id: "general", name: "General Assistant", desc: "A bit of everything", icon: Coffee },
];

export default function OnboardingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [agentName, setAgentName] = useState("Jarvis");
  const [personality, setPersonality] = useState("");
  const [useCase, setUseCase] = useState("");
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    if (!session) return;
    fetch("/api/onboarding").then(r => r.json()).then(d => {
      if (d.onboarded) router.replace("/chat");
    }).catch(() => {});
  }, [session, router]);

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentName, agentPersonality: personality, agentUseCase: useCase }),
      });
      // Simulate deploy animation
      await new Promise(r => setTimeout(r, 2500));
      router.push("/chat");
    } catch {
      setDeploying(false);
    }
  };

  const canProceed = step === 0 ? agentName.trim().length > 0 : step === 1 ? !!personality : step === 2 ? !!useCase : true;

  return (
    <div className="min-h-screen bg-jarvis-bg flex items-center justify-center relative overflow-hidden">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] bg-jarvis-bg-secondary/40 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-20%] right-[-5%] w-[500px] h-[500px] bg-jarvis-accent/[0.04] rounded-full blur-[160px]" />
      </div>

      <div className="w-full max-w-xl mx-auto px-6 relative z-10">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${step >= i ? "bg-jarvis-accent scale-110" : "bg-white/[0.1]"}`} />
              {i < 3 && <div className={`w-8 h-px transition-all duration-500 ${step > i ? "bg-jarvis-accent" : "bg-white/[0.08]"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 0: Name */}
          {step === 0 && (
            <motion.div key="name" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center mx-auto mb-6">
                <Bot className="w-8 h-8 text-jarvis-accent" />
              </div>
              <h1 className="text-display-sm text-gradient-subtle mb-2">Name your AI agent</h1>
              <p className="text-body-sm text-jarvis-text-secondary mb-8">Give it a name that feels right. You can always change this later.</p>

              <div className="max-w-xs mx-auto">
                <input
                  type="text" value={agentName} onChange={e => setAgentName(e.target.value)}
                  placeholder="e.g. Jarvis, Atlas, Nova..."
                  className="input-glass text-center text-lg font-medium"
                  autoFocus
                />
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {["Jarvis", "Atlas", "Nova", "Sage", "Pixel", "Rex"].map(n => (
                    <button key={n} onClick={() => setAgentName(n)}
                      className={`px-3 py-1 rounded-full text-body-sm transition-all ${agentName === n ? "bg-jarvis-accent/20 text-jarvis-accent border border-jarvis-accent/30" : "bg-white/[0.04] text-jarvis-text-muted border border-white/[0.06] hover:border-white/[0.12]"}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 1: Personality */}
          {step === 1 && (
            <motion.div key="personality" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <h1 className="text-display-sm text-gradient-subtle mb-2">Choose a personality</h1>
              <p className="text-body-sm text-jarvis-text-secondary mb-8">How should <span className="text-jarvis-accent font-medium">{agentName}</span> communicate with you?</p>

              <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                {personalities.map(p => (
                  <button key={p.id} onClick={() => setPersonality(p.id)}
                    className={`text-left p-4 rounded-xl border transition-all duration-300 ${personality === p.id ? "border-jarvis-accent/40 bg-jarvis-accent/[0.06]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"}`}>
                    <p.icon className={`w-5 h-5 mb-2 ${p.color}`} />
                    <div className="text-body-sm font-medium text-jarvis-text-primary">{p.name}</div>
                    <div className="text-micro text-jarvis-text-muted mt-0.5">{p.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 2: Use Case */}
          {step === 2 && (
            <motion.div key="usecase" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <h1 className="text-display-sm text-gradient-subtle mb-2">What will you use it for?</h1>
              <p className="text-body-sm text-jarvis-text-secondary mb-8">Pick the primary focus. <span className="text-jarvis-accent font-medium">{agentName}</span> can do everything, but this helps optimize.</p>

              <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                {useCases.map(u => (
                  <button key={u.id} onClick={() => setUseCase(u.id)}
                    className={`text-left p-4 rounded-xl border transition-all duration-300 ${useCase === u.id ? "border-jarvis-accent/40 bg-jarvis-accent/[0.06]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"}`}>
                    <u.icon className="w-5 h-5 mb-2 text-jarvis-text-secondary" />
                    <div className="text-body-sm font-medium text-jarvis-text-primary">{u.name}</div>
                    <div className="text-micro text-jarvis-text-muted mt-0.5">{u.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Deploy */}
          {step === 3 && (
            <motion.div key="deploy" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              {deploying ? (
                <div>
                  <div className="w-20 h-20 rounded-2xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <Rocket className="w-10 h-10 text-jarvis-accent" />
                  </div>
                  <h1 className="text-display-sm text-gradient-primary mb-2">Deploying {agentName}...</h1>
                  <p className="text-body-sm text-jarvis-text-secondary">Setting up your AI agent. This takes a few seconds.</p>
                  <div className="mt-8 max-w-xs mx-auto">
                    <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div className="h-full bg-jarvis-accent rounded-full" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.5, ease: "easeInOut" }} />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="w-16 h-16 rounded-2xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center mx-auto mb-6">
                    <Rocket className="w-8 h-8 text-jarvis-accent" />
                  </div>
                  <h1 className="text-display-sm text-gradient-subtle mb-2">Ready to deploy</h1>
                  <p className="text-body-sm text-jarvis-text-secondary mb-8">Your AI agent is configured and ready to go.</p>

                  <div className="max-w-sm mx-auto rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 text-left space-y-4 mb-8">
                    <div className="flex justify-between"><span className="text-body-sm text-jarvis-text-muted">Agent Name</span><span className="text-body-sm text-jarvis-text-primary font-medium">{agentName}</span></div>
                    <div className="flex justify-between"><span className="text-body-sm text-jarvis-text-muted">Personality</span><span className="text-body-sm text-jarvis-text-primary font-medium">{personalities.find(p => p.id === personality)?.name}</span></div>
                    <div className="flex justify-between"><span className="text-body-sm text-jarvis-text-muted">Primary Use</span><span className="text-body-sm text-jarvis-text-primary font-medium">{useCases.find(u => u.id === useCase)?.name}</span></div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation buttons */}
        {!deploying && (
          <div className="flex items-center justify-between mt-10 max-w-lg mx-auto">
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              className={`flex items-center gap-2 btn-ghost text-body-sm ${step === 0 ? "opacity-0 pointer-events-none" : ""}`}>
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} disabled={!canProceed}
                className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleDeploy} className="btn-primary flex items-center gap-2 px-8">
                <Rocket className="w-4 h-4" /> Deploy Agent
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
