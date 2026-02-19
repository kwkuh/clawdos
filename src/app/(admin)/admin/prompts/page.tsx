"use client";
import { useState, useEffect } from "react";
import { FileText, Save, Loader2, RefreshCw, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDir, setActiveDir] = useState("main");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchPrompts = async () => {
    const res = await fetch("/api/admin/prompts");
    const data = await res.json();
    setPrompts(data.prompts || []);
    const main = data.prompts?.find((p: any) => p.dir === "main");
    if (main) setContent(main.content);
    setLoading(false);
  };

  useEffect(() => { fetchPrompts(); }, []);

  const switchDir = (dir: string) => {
    setActiveDir(dir);
    const p = prompts.find(p => p.dir === dir);
    setContent(p?.content || "");
  };

  const savePrompt = async () => {
    setSaving(true);
    await fetch("/api/admin/prompts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dir: activeDir, content }) });
    setSaving(false);
  };

  const syncAll = async () => {
    setSaving(true);
    await fetch("/api/admin/prompts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "sync_all", content }) });
    setSaving(false);
    fetchPrompts();
  };

  const copyContent = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 flex items-center justify-center">
            <FileText className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">System Prompts</h1>
            <p className="text-body-sm text-jarvis-text-muted">Edit SOUL.md — the agent's identity and instructions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={copyContent} className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-white/[0.04] text-xs text-jarvis-text-muted">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={syncAll} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-400 text-xs font-medium hover:bg-purple-500/20">
            <RefreshCw className="w-3.5 h-3.5" /> Sync to All Agents
          </button>
          <button onClick={savePrompt} disabled={saving} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-jarvis-accent text-white text-xs font-medium hover:bg-jarvis-accent/90 disabled:opacity-50">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
          </button>
        </div>
      </div>

      {/* Agent directory tabs */}
      <div className="flex gap-1 bg-white/[0.02] rounded-xl p-1 border border-white/[0.06]">
        {["main", "conv", "user", "test"].map(dir => (
          <button key={dir} onClick={() => switchDir(dir)}
            className={cn("flex-1 px-4 py-2 rounded-lg text-xs font-medium transition-all",
              activeDir === dir ? "bg-jarvis-accent/10 text-jarvis-accent" : "text-jarvis-text-muted hover:text-jarvis-text-primary hover:bg-white/[0.03]")}>
            {dir.charAt(0).toUpperCase() + dir.slice(1)} Agent
          </button>
        ))}
      </div>

      {/* Editor */}
      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="relative">
          <textarea value={content} onChange={e => setContent(e.target.value)}
            className="w-full h-[500px] bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 text-xs text-jarvis-text-primary font-mono leading-relaxed resize-none focus:outline-none focus:border-jarvis-accent/30"
            placeholder="Enter system prompt (SOUL.md) content..." />
          <div className="absolute bottom-3 right-3 text-[10px] text-jarvis-text-muted/40">{content.length} chars</div>
        </div>
      )}
    </div>
  );
}
