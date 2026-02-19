"use client";
import { useState, useEffect } from "react";
import { Code, Loader2, Globe, Terminal, Search, Database, FileText, MessageSquare, Zap, Save, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const defaultSkills = [
  { id: "web_search", name: "Web Search", desc: "Search the internet for real-time information", icon: "Globe", enabled: true, category: "Tools" },
  { id: "code_exec", name: "Code Execution", desc: "Run Python/JavaScript code in sandbox", icon: "Terminal", enabled: true, category: "Tools" },
  { id: "web_browse", name: "Web Browsing", desc: "Read and extract content from web pages", icon: "Search", enabled: true, category: "Tools" },
  { id: "memory", name: "Persistent Memory", desc: "Remember user preferences and context between sessions", icon: "Database", enabled: true, category: "Core" },
  { id: "file_ops", name: "File Operations", desc: "Read, write, and process uploaded files", icon: "FileText", enabled: true, category: "Tools" },
  { id: "multi_turn", name: "Multi-Turn Chat", desc: "Maintain context across conversations", icon: "MessageSquare", enabled: true, category: "Core" },
  { id: "auto_router", name: "Auto Model Router", desc: "Automatically pick the best model per prompt", icon: "Zap", enabled: true, category: "Core" },
];

const iconMap: Record<string, any> = { Globe, Terminal, Search, Database, FileText, MessageSquare, Zap };

export default function SkillsPage() {
  const [skills, setSkills] = useState(defaultSkills);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/admin/appearance").then(r => r.json()).then(d => {
      if (d.skills) {
        setSkills(prev => prev.map(s => ({ ...s, enabled: d.skills[s.id] !== undefined ? d.skills[s.id] : s.enabled })));
      }
    });
  }, []);

  const toggle = (id: string) => {
    setSkills(s => s.map(sk => sk.id === id ? { ...sk, enabled: !sk.enabled } : sk));
  };

  const save = async () => {
    setSaving(true);
    const skillState: Record<string, boolean> = {};
    skills.forEach(s => { skillState[s.id] = s.enabled; });
    await fetch("/api/admin/appearance", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills: skillState }),
    });
    setSaving(false);
    setToast("Saved"); setTimeout(() => setToast(""), 2000);
  };

  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5"><Check className="w-3.5 h-3.5" />{toast}</div>}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 flex items-center justify-center">
            <Code className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">Agent Skills</h1>
            <p className="text-body-sm text-jarvis-text-muted">Toggle capabilities available to agents</p>
          </div>
        </div>
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jarvis-accent text-white text-xs font-medium hover:bg-jarvis-accent/90 disabled:opacity-50">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
        </button>
      </div>

      {categories.map(cat => (
        <div key={cat}>
          <h2 className="text-xs font-semibold text-jarvis-text-secondary mb-3 uppercase tracking-wider">{cat}</h2>
          <div className="grid grid-cols-2 gap-3">
            {skills.filter(s => s.category === cat).map(skill => {
              const Icon = iconMap[skill.icon] || Code;
              return (
                <div key={skill.id}
                  className={cn("flex items-center gap-4 px-5 py-4 rounded-xl border transition-all cursor-pointer",
                    skill.enabled ? "bg-white/[0.02] border-white/[0.06] hover:border-white/[0.1]" : "bg-white/[0.01] border-white/[0.03] opacity-50")}
                  onClick={() => toggle(skill.id)}>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
                    skill.enabled ? "bg-jarvis-accent/[0.08]" : "bg-white/[0.03]")}>
                    <Icon className={cn("w-5 h-5", skill.enabled ? "text-jarvis-accent" : "text-jarvis-text-muted")} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-jarvis-text-primary">{skill.name}</p>
                    <p className="text-[10px] text-jarvis-text-muted">{skill.desc}</p>
                  </div>
                  <div className={cn("w-10 h-6 rounded-full transition-colors flex items-center px-0.5",
                    skill.enabled ? "bg-jarvis-accent" : "bg-white/[0.1]")}>
                    <div className={cn("w-5 h-5 rounded-full bg-white transition-transform", skill.enabled ? "translate-x-4" : "translate-x-0")} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
