"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Zap, Sparkles, Crown, Route } from "lucide-react";

const models = [
  { id: "auto", name: "Auto Router", description: "Smart routing based on prompt", tier: "recommended", speed: "Adaptive", icon: Route, color: "text-violet-400" },
  { id: "us/claude-opus-4-6", name: "Claude Opus 4.6", description: "Vision, tools, reasoning", tier: "premium", speed: "Slow", icon: Crown, color: "text-amber-400", pricing: "$5.50 / $27.50" },
  { id: "moonshotai/kimi-k2.5", name: "Kimi K2.5", description: "Fast all-rounder, great value", tier: "value", speed: "Fast", icon: Zap, color: "text-emerald-400", pricing: "$0.60 / $3.00" },
  { id: "gpt-5.2-chat-latest", name: "GPT-5.2", description: "Code, reasoning, creative", tier: "pro", speed: "Medium", icon: Sparkles, color: "text-blue-400", pricing: "$1.75 / $14.00" },
  { id: "anthropic/claude-opus-4-5-20251101", name: "Claude Opus 4.5", description: "Strong reasoning & analysis", tier: "premium", speed: "Medium", icon: Crown, color: "text-amber-400", pricing: "$5.00 / $25.00" },
];

interface ModelSelectorProps {
  selected: string;
  onSelect: (id: string) => void;
}

export function ModelSelector({ selected, onSelect }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = models.find((m) => m.id === selected) || models[0];
  const Icon = current.icon;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 px-3 py-1.5 glass glass-hover rounded-lg text-sm">
        <Icon className={cn("w-4 h-4", current.color)} />
        <span className="text-jarvis-text-primary">{current.name}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 text-jarvis-text-muted transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 glass-strong rounded-xl overflow-hidden z-50 shadow-xl shadow-black/20">
          {models.map((m) => {
            const MIcon = m.icon;
            return (
              <button key={m.id} onClick={() => { onSelect(m.id); setIsOpen(false); }}
                className={cn("w-full flex items-start gap-3 px-4 py-3 text-left transition-colors",
                  selected === m.id ? "bg-jarvis-accent/10" : "hover:bg-white/[0.04]"
                )}>
                <MIcon className={cn("w-5 h-5 mt-0.5", m.color)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-jarvis-text-primary">{m.name}</span>
                    {m.pricing && <span className="text-xs text-jarvis-text-muted">{m.pricing}</span>}
                  </div>
                  <p className="text-xs text-jarvis-text-secondary mt-0.5">{m.description}</p>
                  <span className="text-[10px] text-jarvis-text-muted">{m.speed}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

