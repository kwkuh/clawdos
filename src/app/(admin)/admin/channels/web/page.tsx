"use client";
import { useState, useEffect } from "react";
import { Globe, Save, Loader2, MessageSquare, Shield, Check } from "lucide-react";

export default function WebChatPage() {
  const [config, setConfig] = useState<any>({ welcomeMessage: "", suggestedPrompts: "", rateLimit: 60 });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/admin/appearance").then(r => r.json()).then(d => {
      const wc = d.webChat || {};
      setConfig({
        welcomeMessage: wc.welcomeMessage || "Hello! How can I help you today?",
        suggestedPrompts: wc.suggestedPrompts || "What can you do?\nHelp me write an email\nAnalyze this data",
        rateLimit: wc.rateLimit || 60,
      });
    });
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/admin/appearance", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ webChat: config }),
    });
    setSaving(false);
    setToast("Saved"); setTimeout(() => setToast(""), 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5"><Check className="w-3.5 h-3.5" />{toast}</div>}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
            <Globe className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">Web Chat</h1>
            <p className="text-body-sm text-[#9B9B9B]">Configure the web chat experience</p>
          </div>
        </div>
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-clawdos-accent text-white text-xs font-medium hover:bg-clawdos-accent/90 disabled:opacity-50">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
        </button>
      </div>

      <div className="space-y-4">
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Welcome Message</h3>
          <textarea value={config.welcomeMessage} onChange={e => setConfig({ ...config, welcomeMessage: e.target.value })}
            className="w-full h-20 bg-black/[0.03] border border-black/[0.08] rounded-xl p-3 text-xs text-[#1A1A1A] resize-none focus:outline-none focus:border-clawdos-accent/30" />
        </div>

        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#1A1A1A]">Suggested Prompts</h3>
          <p className="text-[10px] text-[#9B9B9B]">One prompt per line. Shown as quick-start buttons in chat.</p>
          <textarea value={config.suggestedPrompts} onChange={e => setConfig({ ...config, suggestedPrompts: e.target.value })}
            rows={4}
            className="w-full bg-black/[0.03] border border-black/[0.08] rounded-xl p-3 text-xs text-[#1A1A1A] resize-none focus:outline-none focus:border-clawdos-accent/30" />
        </div>

        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-2"><Shield className="w-4 h-4" /> Rate Limiting</h3>
          <div className="flex items-center gap-3">
            <input type="number" value={config.rateLimit} onChange={e => setConfig({ ...config, rateLimit: parseInt(e.target.value) || 60 })}
              className="w-24 px-3 py-2 bg-black/[0.03] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A] text-center focus:outline-none" />
            <span className="text-xs text-[#9B9B9B]">messages per hour per user</span>
          </div>
        </div>
      </div>
    </div>
  );
}
