"use client";
import { useState, useEffect } from "react";
import { Plug, CreditCard, Send, Globe, Check, X, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export default function IntegrationsPage() {
  const [telegram, setTelegram] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/telegram").then(r => r.json()).then(d => setTelegram(d)).catch(() => {});
  }, []);

  const integrations = [
    { name: "Stripe", desc: "Payment processing for subscriptions and credit top-ups", icon: CreditCard, color: "text-purple-400", connected: false, configUrl: "/admin/settings" },
    { name: "Telegram Bot", desc: "Messaging channel via Telegram", icon: Send, color: "text-blue-400", connected: !!telegram?.botInfo, configUrl: "/admin/channels/telegram" },
    { name: "OpenClaw", desc: "Agent runtime engine", icon: Globe, color: "text-emerald-400", connected: true, configUrl: "/admin/system" },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
          <Plug className="w-5 h-5 text-jarvis-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Integrations</h1>
          <p className="text-body-sm text-jarvis-text-muted">Third-party service connections</p>
        </div>
      </div>

      <div className="space-y-3">
        {integrations.map(int => (
          <div key={int.name} className={cn("flex items-center gap-4 px-5 py-5 rounded-2xl border transition-all",
            int.connected ? "bg-white/[0.02] border-white/[0.06]" : "bg-white/[0.01] border-white/[0.04]")}>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center",
              int.connected ? "bg-emerald-500/10" : "bg-white/[0.04]")}>
              <int.icon className={cn("w-6 h-6", int.connected ? "text-emerald-400" : int.color)} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-jarvis-text-primary">{int.name}</h3>
                {int.connected ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" /> Connected</span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-jarvis-text-muted flex items-center gap-1"><X className="w-3 h-3" /> Not Connected</span>
                )}
              </div>
              <p className="text-xs text-jarvis-text-muted mt-0.5">{int.desc}</p>
            </div>
            <a href={int.configUrl} className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-white/[0.04] text-xs text-jarvis-text-muted">
              Configure <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
