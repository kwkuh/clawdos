
"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Zap, Sparkles, Crown, Route, Brain, ImageIcon, Wrench, Loader2 } from "lucide-react";

interface ModelInfo {
  id: string; name: string; tier: string; provider: string; providerDisplay: string;
  priceInput: number; priceOutput: number; contextWindow: number; maxTokens: number;
  reasoning: boolean; vision: boolean; tools: boolean;
}

function tierIcon(tier: string) {
  return tier === "light" ? Zap : tier === "premium" ? Crown : Sparkles;
}
function tierColor(tier: string) {
  return tier === "light" ? "text-emerald-400" : tier === "premium" ? "text-amber-400" : "text-blue-400";
}

interface ModelSelectorProps {
  selected: string;
  onSelect: (id: string) => void;
}

export function ModelSelector({ selected, onSelect }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [primaryModel, setPrimaryModel] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/models").then(r => r.json()).then(data => {
      setModels(data.models || []);
      setPrimaryModel(data.routing?.primary || null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Build display list: Auto Router + models from DB
  const allOptions = [
    { id: "auto", name: "Auto Router", tier: "recommended", provider: "", providerDisplay: "", priceInput: 0, priceOutput: 0, contextWindow: 0, maxTokens: 0, reasoning: false, vision: false, tools: false },
    ...models,
  ];

  const current = allOptions.find(m => m.id === selected) || allOptions[0];
  const Icon = current.id === "auto" ? Route : tierIcon(current.tier);

  if (loading) return <div className="px-3 py-1.5 text-body-sm text-clawdos-text-muted"><Loader2 className="w-4 h-4 animate-spin inline mr-1" />Loading models...</div>;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 px-3 py-1.5 glass glass-hover rounded-lg text-sm">
        <Icon className={cn("w-4 h-4", current.id === "auto" ? "text-violet-400" : tierColor(current.tier))} />
        <span className="text-clawdos-text-primary">{current.name}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 text-clawdos-text-muted transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 glass-strong rounded-xl overflow-hidden z-50 shadow-xl shadow-black/20 max-h-[60vh] overflow-y-auto">
          {allOptions.map(m => {
            const MIcon = m.id === "auto" ? Route : tierIcon(m.tier);
            const isPrimary = m.id === primaryModel;
            return (
              <button key={m.id} onClick={() => { onSelect(m.id); setIsOpen(false); }}
                className={cn("w-full flex items-start gap-3 px-4 py-3 text-left transition-colors",
                  selected === m.id ? "bg-clawdos-accent/10" : "hover:bg-white/[0.04]")}>
                <MIcon className={cn("w-5 h-5 mt-0.5", m.id === "auto" ? "text-violet-400" : tierColor(m.tier))} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-body-sm font-medium text-clawdos-text-primary">{m.name}</span>
                    {isPrimary && <span className="text-[9px] px-1 py-0.5 rounded bg-clawdos-accent/10 text-clawdos-accent">DEFAULT</span>}
                  </div>
                  {m.id === "auto" ? (
                    <p className="text-micro text-clawdos-text-muted">Smart routing  -  picks the best model for your prompt</p>
                  ) : (
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-clawdos-text-muted">{m.providerDisplay}</span>
                      <span className="text-[10px] text-clawdos-text-muted">*</span>
                      <span className="text-[10px] text-clawdos-text-muted">${m.priceInput} / ${m.priceOutput} per 1M</span>
                      <div className="flex gap-0.5 ml-auto">
                        {m.reasoning && <Brain className="w-3 h-3 text-purple-400" />}
                        {m.vision && <ImageIcon className="w-3 h-3 text-blue-400" />}
                        {m.tools && <Wrench className="w-3 h-3 text-amber-400" />}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

