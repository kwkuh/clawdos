"use client";
import { useState, useEffect } from "react";
import { Send, Users, Globe, Loader2, Check, AlertTriangle, Bot, Link } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TelegramPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/telegram").then(r => r.json()).then(d => { setSettings(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const connected = settings?.botInfo;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center">
          <Send className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Telegram Bot</h1>
          <p className="text-body-sm text-jarvis-text-muted">Manage Telegram bot integration</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="space-y-4">
          {/* Status */}
          <div className={cn("flex items-center gap-4 px-5 py-4 rounded-xl border",
            connected ? "bg-emerald-500/[0.05] border-emerald-500/10" : "bg-amber-500/[0.05] border-amber-500/10")}>
            {connected ? <Check className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-amber-400" />}
            <div>
              <p className={cn("text-sm font-semibold", connected ? "text-emerald-400" : "text-amber-400")}>
                {connected ? `Connected — @${settings.botInfo.username}` : "Not Connected"}
              </p>
              <p className="text-[10px] text-jarvis-text-muted">{connected ? "Bot is receiving messages" : "Configure bot token in Platform Settings"}</p>
            </div>
          </div>

          {connected && (
            <>
              {/* Bot Info */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-jarvis-text-primary flex items-center gap-2"><Bot className="w-4 h-4" /> Bot Info</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="px-3 py-2 bg-white/[0.02] rounded-lg">
                    <p className="text-[10px] text-jarvis-text-muted">Username</p>
                    <p className="text-xs text-jarvis-text-primary font-mono">@{settings.botInfo.username}</p>
                  </div>
                  <div className="px-3 py-2 bg-white/[0.02] rounded-lg">
                    <p className="text-[10px] text-jarvis-text-muted">Bot Name</p>
                    <p className="text-xs text-jarvis-text-primary">{settings.botInfo.first_name}</p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-jarvis-text-primary flex items-center gap-2"><Users className="w-4 h-4" /> Linked Users</h3>
                <p className="text-2xl font-bold text-jarvis-text-primary mt-2">{settings.linkedUsers || 0}</p>
                <p className="text-[10px] text-jarvis-text-muted">users have linked their Telegram accounts</p>
              </div>

              {/* Webhook */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-jarvis-text-primary flex items-center gap-2"><Globe className="w-4 h-4" /> Webhook</h3>
                <p className="text-xs font-mono text-jarvis-text-muted mt-2 break-all">{settings.webhookUrl || "Not configured"}</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
