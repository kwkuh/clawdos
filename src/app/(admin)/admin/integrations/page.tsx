"use client";
import { useState, useEffect } from "react";
import { Plug, CreditCard, Send, Server, Check, X, ExternalLink, RefreshCw, Loader2, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export default function IntegrationsPage() {
  const [telegram, setTelegram] = useState<any>(null);
  const [system, setSystem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/telegram").then(r => r.json()).catch(() => ({})),
      fetch("/api/admin/system").then(r => r.json()).catch(() => ({})),
    ]).then(([tg, sys]) => {
      setTelegram(tg);
      setSystem(sys);
      setLoading(false);
    });
  }, []);

  const integrations = [
    {
      name: "Telegram Bot", desc: "Messaging channel — users chat with their AI agent via Telegram",
      icon: Send, color: "text-[#2AABEE]", bg: "bg-[#2AABEE]/10",
      connected: !!telegram?.botInfo, detail: telegram?.botInfo ? "@" + telegram.botInfo.username : "Not connected",
      configUrl: "/admin/channels/telegram", actionLabel: telegram?.botInfo ? "Manage" : "Connect",
    },
    {
      name: "OpenClaw Engine", desc: "Agent runtime — handles AI model routing, tools, memory, and skills",
      icon: Server, color: "text-emerald-400", bg: "bg-emerald-500/10",
      connected: true, detail: "Running on ws://127.0.0.1:18789",
      configUrl: "/admin/system", actionLabel: "Monitor",
    },
    {
      name: "PostgreSQL", desc: "Primary database — users, conversations, messages, credits",
      icon: Server, color: "text-blue-400", bg: "bg-blue-500/10",
      connected: true, detail: system?.db?.size || "Connected",
      configUrl: "/admin/database", actionLabel: "Browse",
    },
    {
      name: "Stripe Payments", desc: "Payment processing for subscriptions and credit top-ups",
      icon: CreditCard, color: "text-purple-400", bg: "bg-purple-500/10",
      connected: false, detail: "Not configured — needed for live billing",
      configUrl: "/admin/settings", actionLabel: "Setup",
    },
    {
      name: "GitHub CI/CD", desc: "Auto-deploy on push to main branch",
      icon: Settings, color: "text-jarvis-text-muted", bg: "bg-white/[0.04]",
      connected: true, detail: "github.com/kwkuh/jarvis-md → deploy on push",
      configUrl: "https://github.com/kwkuh/jarvis-md/actions", actionLabel: "View Runs", external: true,
    },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
          <Plug className="w-5 h-5 text-jarvis-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Integrations</h1>
          <p className="text-body-sm text-jarvis-text-muted">Connected services and third-party integrations</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="space-y-3">
          {integrations.map(int => (
            <div key={int.name} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.1] transition-all">
              <div className="flex items-center gap-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", int.bg)}>
                  <int.icon className={cn("w-6 h-6", int.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-semibold text-jarvis-text-primary">{int.name}</h3>
                    {int.connected ? (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-0.5"><Check className="w-2.5 h-2.5" />Connected</span>
                    ) : (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/[0.04] text-jarvis-text-muted/60 font-bold uppercase tracking-wider flex items-center gap-0.5"><X className="w-2.5 h-2.5" />Not Connected</span>
                    )}
                  </div>
                  <p className="text-[10px] text-jarvis-text-muted">{int.desc}</p>
                  <p className="text-[10px] text-jarvis-text-muted/50 mt-0.5 font-mono">{int.detail}</p>
                </div>
                <a href={int.configUrl} target={int.external ? "_blank" : undefined} rel={int.external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.06] text-xs text-jarvis-text-primary font-medium transition-colors">
                  {int.actionLabel} {int.external && <ExternalLink className="w-3 h-3" />}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
