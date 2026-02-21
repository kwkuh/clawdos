"use client";
import { useState, useEffect } from "react";
import { Plug, CreditCard, Send, Server, Check, X, ExternalLink, Loader2, Settings, Globe } from "lucide-react";

export default function IntegrationsPage() {
  const [telegram, setTelegram] = useState<any>(null);
  const [system, setSystem] = useState<any>(null);
  const [billing, setBilling] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/telegram").then(r => r.json()).catch(() => ({})),
      fetch("/api/admin/system").then(r => r.json()).catch(() => ({})),
      fetch("/api/billing/status").then(r => r.json()).catch(() => ({})),
    ]).then(([tg, sys, bill]) => {
      setTelegram(tg);
      setSystem(sys);
      setBilling(bill);
      setLoading(false);
    });
  }, []);

  const polarConnected = !!(process.env.NEXT_PUBLIC_POLAR_ACCESS_TOKEN || billing?.plan);

  const integrations = [
    {
      name: "Telegram Bot", desc: "Messaging channel \u2014 users chat with their AI agent via Telegram",
      icon: Send, color: "text-[#2AABEE]", bg: "bg-[#2AABEE]/10",
      connected: !!telegram?.botInfo, detail: telegram?.botInfo ? "@" + telegram.botInfo.username : "Not connected",
      configUrl: "/admin/channels/telegram", actionLabel: telegram?.botInfo ? "Manage" : "Connect",
    },
    {
      name: "OpenClaw Engine", desc: "Agent runtime \u2014 handles AI model routing, tools, memory, and skills",
      icon: Server, color: "text-emerald-600", bg: "bg-emerald-50",
      connected: true, detail: "Running on ws://127.0.0.1:18789",
      configUrl: "/admin/system", actionLabel: "Monitor",
    },
    {
      name: "PostgreSQL", desc: "Primary database \u2014 users, conversations, messages, credits",
      icon: Server, color: "text-blue-600", bg: "bg-blue-50",
      connected: true, detail: system?.database?.sizeHuman || system?.db?.size || "Connected",
      configUrl: "/admin/database", actionLabel: "Browse",
    },
    {
      name: "Polar.sh Billing", desc: "Merchant of Record \u2014 subscriptions, credit top-ups, global tax/VAT handled automatically",
      icon: CreditCard, color: "text-blue-600", bg: "bg-blue-500/10",
      connected: polarConnected, detail: polarConnected ? "Active \u2014 Claw $19 / Pro $49 / Team $99" : "Pending setup \u2014 create products in Polar dashboard",
      configUrl: polarConnected ? "https://polar.sh/dashboard" : "/admin/settings", actionLabel: polarConnected ? "Dashboard" : "Setup",
      external: polarConnected,
    },
    {
      name: "Composio Tools", desc: "800+ app integrations \u2014 GitHub, Slack, Notion, Google Workspace, and more",
      icon: Globe, color: "text-orange-600", bg: "bg-orange-50",
      connected: true, detail: "REST API \u2014 per-user OAuth via Composio entities",
      configUrl: "https://app.composio.dev", actionLabel: "Dashboard", external: true,
    },
    {
      name: "GitHub CI/CD", desc: "Auto-deploy on push to main branch",
      icon: Settings, color: "text-[#9B9B9B]", bg: "bg-black/[0.04]",
      connected: true, detail: "github.com/kwkuh/jarvis-md \u2192 deploy on push",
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
          <h1 className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>Integrations</h1>
          <p className="text-[13px]" style={{ color: "var(--admin-text-muted)" }}>Connected services and third-party integrations</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ color: "var(--admin-text-muted)" }} /> : (
        <div className="space-y-3">
          {integrations.map(int => (
            <div key={int.name} className="admin-card rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${int.bg}`}>
                  <int.icon className={`w-6 h-6 ${int.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>{int.name}</h3>
                    {int.connected ? (
                      <span className="admin-badge admin-badge-green flex items-center gap-0.5"><Check className="w-2.5 h-2.5" />Connected</span>
                    ) : (
                      <span className="admin-badge admin-badge-gray flex items-center gap-0.5"><X className="w-2.5 h-2.5" />Not Connected</span>
                    )}
                  </div>
                  <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>{int.desc}</p>
                  <p className="text-[10px] font-mono mt-0.5" style={{ color: "var(--admin-text-muted)", opacity: 0.6 }}>{int.detail}</p>
                </div>
                <a href={int.configUrl} target={int.external ? "_blank" : undefined} rel={int.external ? "noopener noreferrer" : undefined}
                  className="admin-btn admin-btn-secondary text-[12px]">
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
