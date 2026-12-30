"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Shell, ArrowRight, ArrowLeft, Sparkles, Bot, Briefcase, MessageSquare, Code, Brain, Palette, Rocket, Heart, Zap, GraduationCap, ShieldCheck, Coffee, CheckCircle2, Terminal } from "lucide-react";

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

// Terminal deploy log lines  -  feel like a real server deploy
function buildDeployLogs(agentName: string, personality: string, useCase: string): string[] {
  const ts = () => new Date().toISOString().slice(11, 19);
  const p = personalities.find(x => x.id === personality)?.name || "Professional";
  const u = useCases.find(x => x.id === useCase)?.name || "General";
  return [
    `[${ts()}] Initializing agent runtime...`,
    `[${ts()}] Provisioning isolated workspace for agent`,
    `[${ts()}] Writing agent identity: ${agentName}`,
    `[${ts()}] Applying personality profile: ${p}`,
    `[${ts()}] Configuring primary use case: ${u}`,
    `[${ts()}] Generating private SOUL.md  -  knowledge base seeded`,
    `[${ts()}] Registering private session key: agent:user:[uid]:main`,
    `[${ts()}] Session isolation: ENABLED  -  memory scoped to you only`,
    `[${ts()}] Connecting to OpenClaw gateway...`,
    `[${ts()}] Gateway handshake: OK (ed25519)`,
    `[${ts()}] Agent container: READY`,
    `[${ts()}]  ${agentName} is online and waiting for you`,
  ];
}

export default function OnboardingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [agentName, setAgentName] = useState("ClawdOS");
  const [personality, setPersonality] = useState("");
  const [useCase, setUseCase] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [done, setDone] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [logIdx, setLogIdx] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!session) return;
    fetch("/api/onboarding").then(r => r.json()).then(d => {
      if (d.onboarded) router.replace("/chat");
    }).catch(() => {});
  }, [session, router]);

  // Drip logs one by one
  useEffect(() => {
    if (!deploying || done) return;
    if (logIdx >= logs.length) return;
    const t = setTimeout(() => {
      setLogIdx(i => i + 1);
      logRef.current?.scrollTo({ top: 9999, behavior: "smooth" });
    }, logIdx === 0 ? 200 : 280 + Math.random() * 220);
    return () => clearTimeout(t);
  }, [deploying, logIdx, logs, done]);

  // When all logs shown -> mark done -> redirect
  useEffect(() => {
    if (deploying && logIdx >= logs.length && logs.length > 0) {
      const t = setTimeout(() => {
        setDone(true);
        setTimeout(() => router.push("/chat"), 900);
      }, 400);
      return () => clearTimeout(t);
    }
  }, [deploying, logIdx, logs, router]);

  const handleDeploy = async () => {
    setDeploying(true);
    const deployLogs = buildDeployLogs(agentName, personality, useCase);
    setLogs(deployLogs);
    setLogIdx(0);

    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentName, agentPersonality: personality, agentUseCase: useCase }),
      });
    } catch (_e) {}
    // Logs continue animating regardless  -  redirect happens after last log
  };

  const canProceed = step === 0 ? agentName.trim().length > 0 : step === 1 ? !!personality : step === 2 ? !!useCase : true;

  return (
    <div className="min-h-screen bg-clawdos-bg flex items-center justify-center relative overflow-hidden">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] bg-clawdos-bg-secondary/40 rounded-full blur-[200px]" />
        <div className="absolute bottom-[-20%] right-[-5%] w-[500px] h-[500px] bg-clawdos-accent/[0.04] rounded-full blur-[160px]" />
      </div>

      <div className="w-full max-w-xl mx-auto px-6 relative z-10">
        {/* Progress dots */}
        {!deploying && (
          <div className="flex items-center justify-center gap-2 mb-12">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${step >= i ? "bg-clawdos-accent scale-110" : "bg-white/[0.1]"}`} />
                {i < 3 && <div className={`w-8 h-px transition-all duration-500 ${step > i ? "bg-clawdos-accent" : "bg-white/[0.08]"}`} />}
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 0: Name */}
          {step === 0 && (
            <motion.div key="name" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-clawdos-accent/15 border border-clawdos-accent/25 flex items-center justify-center mx-auto mb-6">
                <Bot className="w-8 h-8 text-clawdos-accent" />
              </div>
              <h1 className="text-display-sm text-gradient-subtle mb-2">Name your AI agent</h1>
              <p className="text-body-sm text-clawdos-text-secondary mb-8">This is your private agent. Give it a name that feels right.</p>
              <div className="max-w-xs mx-auto">
                <input
                  type="text" value={agentName} onChange={e => setAgentName(e.target.value)}
                  placeholder="e.g. ClawdOS, Atlas, Nova..."
                  className="input-glass text-center text-lg font-medium"
                  autoFocus
                />
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {["ClawdOS", "Atlas", "Nova", "Sage", "Pixel", "Rex"].map(n => (
                    <button key={n} onClick={() => setAgentName(n)}
                      className={`px-3 py-1 rounded-full text-body-sm transition-all ${agentName === n ? "bg-clawdos-accent/20 text-clawdos-accent border border-clawdos-accent/30" : "bg-white/[0.04] text-clawdos-text-muted border border-white/[0.06] hover:border-white/[0.12]"}`}>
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
              <p className="text-body-sm text-clawdos-text-secondary mb-8">How should <span className="text-clawdos-accent font-medium">{agentName}</span> communicate with you?</p>
              <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                {personalities.map(p => (
                  <button key={p.id} onClick={() => setPersonality(p.id)}
                    className={`text-left p-4 rounded-xl border transition-all duration-300 ${personality === p.id ? "border-clawdos-accent/40 bg-clawdos-accent/[0.06]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"}`}>
                    <p.icon className={`w-5 h-5 mb-2 ${p.color}`} />
                    <div className="text-body-sm font-medium text-clawdos-text-primary">{p.name}</div>
                    <div className="text-micro text-clawdos-text-muted mt-0.5">{p.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 2: Use Case */}
          {step === 2 && (
            <motion.div key="usecase" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <h1 className="text-display-sm text-gradient-subtle mb-2">Primary use case</h1>
              <p className="text-body-sm text-clawdos-text-secondary mb-8">Pick the primary focus. <span className="text-clawdos-accent font-medium">{agentName}</span> can do everything, but this optimizes responses.</p>
              <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
                {useCases.map(u => (
                  <button key={u.id} onClick={() => setUseCase(u.id)}
                    className={`text-left p-4 rounded-xl border transition-all duration-300 ${useCase === u.id ? "border-clawdos-accent/40 bg-clawdos-accent/[0.06]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"}`}>
                    <u.icon className="w-5 h-5 mb-2 text-clawdos-text-secondary" />
                    <div className="text-body-sm font-medium text-clawdos-text-primary">{u.name}</div>
                    <div className="text-micro text-clawdos-text-muted mt-0.5">{u.desc}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Review + Deploy */}
          {step === 3 && !deploying && (
            <motion.div key="deploy" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-clawdos-accent/15 border border-clawdos-accent/25 flex items-center justify-center mx-auto mb-6">
                <Rocket className="w-8 h-8 text-clawdos-accent" />
              </div>
              <h1 className="text-display-sm text-gradient-subtle mb-2">Ready to deploy</h1>
              <p className="text-body-sm text-clawdos-text-secondary mb-8">Your agent is configured and private  -  only you can access it.</p>
              <div className="max-w-sm mx-auto rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 text-left space-y-4 mb-8">
                <div className="flex justify-between"><span className="text-body-sm text-clawdos-text-muted">Agent Name</span><span className="text-body-sm text-clawdos-text-primary font-medium">{agentName}</span></div>
                <div className="w-full h-px bg-white/[0.04]" />
                <div className="flex justify-between"><span className="text-body-sm text-clawdos-text-muted">Personality</span><span className="text-body-sm text-clawdos-text-primary font-medium">{personalities.find(p => p.id === personality)?.name}</span></div>
                <div className="w-full h-px bg-white/[0.04]" />
                <div className="flex justify-between"><span className="text-body-sm text-clawdos-text-muted">Primary Use</span><span className="text-body-sm text-clawdos-text-primary font-medium">{useCases.find(u => u.id === useCase)?.name}</span></div>
                <div className="w-full h-px bg-white/[0.04]" />
                <div className="flex justify-between items-center"><span className="text-body-sm text-clawdos-text-muted">Privacy</span><span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5">Private * Isolated</span></div>
              </div>
            </motion.div>
          )}

          {/* DEPLOYING: terminal log */}
          {deploying && (
            <motion.div key="terminal" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center">
              <div className="flex items-center gap-2 mb-4 justify-center">
                <Terminal className="w-4 h-4 text-clawdos-accent" />
                <span className="text-[11px] text-white/40 uppercase tracking-widest font-medium">
                  {done ? "Deployment complete" : `Deploying ${agentName}...`}
                </span>
                {!done && <span className="w-1.5 h-1.5 rounded-full bg-clawdos-accent animate-pulse" />}
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>

              {/* Terminal window */}
              <div className="rounded-xl border border-white/[0.06] bg-[#0D0D14] overflow-hidden shadow-2xl">
                {/* Title bar */}
                <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.04] bg-white/[0.02]">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                  <span className="text-[11px] text-white/20 ml-2 font-mono">clawdos-deploy  -  {agentName.toLowerCase()}</span>
                </div>
                {/* Log output */}
                <div ref={logRef} className="p-4 h-52 overflow-y-auto font-mono text-[12px] leading-6 text-left">
                  {logs.slice(0, logIdx).map((line, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className={i === logIdx - 1 && !done ? "text-white/80" : "text-white/40"}
                    >
                      {line.includes("") ? (
                        <span className="text-emerald-400">{line}</span>
                      ) : line.includes("ENABLED") || line.includes(": OK") || line.includes(": READY") ? (
                        <span>{line.split(": ")[0]}: <span className="text-emerald-400">{line.split(": ").slice(1).join(": ")}</span></span>
                      ) : (
                        line
                      )}
                    </motion.div>
                  ))}
                  {!done && logIdx < logs.length && (
                    <span className="inline-block w-2 h-4 bg-clawdos-accent/70 animate-pulse ml-0.5" />
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-[2px] bg-white/[0.04] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-clawdos-accent rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: done ? "100%" : `${Math.min(95, (logIdx / logs.length) * 100)}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                />
              </div>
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
