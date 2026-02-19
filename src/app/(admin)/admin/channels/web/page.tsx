"use client";
import { useState, useEffect } from "react";
import { Globe, Save, Loader2, MessageSquare, Palette, Shield } from "lucide-react";

export default function WebChatPage() {
  const [config, setConfig] = useState({ welcomeMessage: "Hello! How can I help you today?", suggestedPrompts: "What can you do?\nHelp me write an email\nAnalyze this data", rateLimit: 60, position: "bottom-right" });
  const [saving, setSaving] = useState(false);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
          <Globe className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Web Chat</h1>
          <p className="text-body-sm text-jarvis-text-muted">Configure the web chat experience</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-jarvis-text-primary flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Welcome Message</h3>
          <textarea value={config.welcomeMessage} onChange={e => setConfig({ ...config, welcomeMessage: e.target.value })}
            className="w-full h-20 bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-xs text-jarvis-text-primary resize-none focus:outline-none focus:border-jarvis-accent/30" />
        </div>

        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-jarvis-text-primary">Suggested Prompts</h3>
          <textarea value={config.suggestedPrompts} onChange={e => setConfig({ ...config, suggestedPrompts: e.target.value })}
            placeholder="One per line..." rows={4}
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-xs text-jarvis-text-primary resize-none focus:outline-none focus:border-jarvis-accent/30" />
        </div>

        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-jarvis-text-primary flex items-center gap-2"><Shield className="w-4 h-4" /> Rate Limiting</h3>
          <div className="flex items-center gap-3">
            <input type="number" value={config.rateLimit} onChange={e => setConfig({ ...config, rateLimit: parseInt(e.target.value) })}
              className="w-24 px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary text-center focus:outline-none" />
            <span className="text-xs text-jarvis-text-muted">messages per hour per user</span>
          </div>
        </div>
      </div>
    </div>
  );
}
