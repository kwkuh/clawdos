"use client";
import { useState, useEffect } from "react";
import { Send, Users, Globe, Loader2, Check, AlertTriangle, Bot, Eye, EyeOff, RefreshCw, Unlink, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TelegramPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [toast, setToast] = useState("");
  const [linkedUsers, setLinkedUsers] = useState<any[]>([]);

  const fetchData = async () => {
    const res = await fetch("/api/admin/telegram");
    const d = await res.json();
    setData(d);
    setLoading(false);
  };

  const fetchLinkedUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const d = await res.json();
      setLinkedUsers((d.users || []).filter((u: any) => u.telegramChatId));
    } catch {}
  };

  useEffect(() => { fetchData(); fetchLinkedUsers(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const connect = async () => {
    if (!token.trim()) return;
    setConfiguring(true);
    try {
      const res = await fetch("/api/admin/telegram", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "configure", token: token.trim() }),
      });
      const d = await res.json();
      if (d.error) { showToast("Error: " + d.error); }
      else { showToast("Bot connected: @" + (d.botInfo?.username || "")); setToken(""); fetchData(); }
    } catch { showToast("Connection failed"); }
    setConfiguring(false);
  };

  const disconnect = async () => {
    if (!confirm("Disconnect Telegram bot? Users will lose bot access.")) return;
    setDisconnecting(true);
    await fetch("/api/admin/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disconnect" }) });
    showToast("Telegram disconnected");
    setDisconnecting(false);
    fetchData();
  };

  const refreshWebhook = async () => {
    const res = await fetch("/api/admin/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "refresh_webhook" }) });
    const d = await res.json();
    showToast(d.ok ? "Webhook refreshed" : "Failed: " + (d.error || "unknown"));
    fetchData();
  };

  const connected = data?.botInfo;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Toast */}
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-jarvis-accent text-white text-xs font-medium shadow-lg">{toast}</div>}

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2AABEE]/20 to-[#2AABEE]/5 flex items-center justify-center">
          <Send className="w-5 h-5 text-[#2AABEE]" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">Telegram Bot</h1>
          <p className="text-body-sm text-jarvis-text-muted">Connect and manage your Telegram bot</p>
        </div>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="space-y-4">
          {/* Connection Status */}
          <div className={cn("flex items-center gap-4 px-5 py-4 rounded-xl border",
            connected ? "bg-emerald-500/[0.05] border-emerald-500/10" : "bg-amber-500/[0.05] border-amber-500/10")}>
            {connected ? <Check className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-amber-400" />}
            <div className="flex-1">
              <p className={cn("text-sm font-semibold", connected ? "text-emerald-400" : "text-amber-400")}>
                {connected ? `Connected — @${data.botInfo.username}` : "Not Connected"}
              </p>
              <p className="text-[10px] text-jarvis-text-muted">{connected ? "Bot is active and receiving messages" : "Connect a Telegram bot to enable messaging channel"}</p>
            </div>
            {connected && (
              <div className="flex gap-1">
                <button onClick={refreshWebhook} className="p-2 rounded-lg hover:bg-white/[0.04]" title="Refresh webhook"><RefreshCw className="w-4 h-4 text-jarvis-text-muted" /></button>
                <button onClick={disconnect} disabled={disconnecting} className="p-2 rounded-lg hover:bg-red-500/10" title="Disconnect">
                  {disconnecting ? <Loader2 className="w-4 h-4 animate-spin text-red-400" /> : <Unlink className="w-4 h-4 text-red-400" />}
                </button>
              </div>
            )}
          </div>

          {/* Connect Form (when not connected) */}
          {!connected && (
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-jarvis-text-primary">Connect Bot</h3>
              <div className="space-y-3">
                <ol className="text-xs text-jarvis-text-muted space-y-1.5 list-decimal list-inside">
                  <li>Open <a href="https://t.me/BotFather" target="_blank" className="text-[#2AABEE] hover:underline">@BotFather</a> on Telegram</li>
                  <li>Send <code className="px-1.5 py-0.5 bg-white/[0.04] rounded text-[10px] font-mono">/newbot</code> and follow the prompts</li>
                  <li>Copy the bot token and paste it below</li>
                </ol>
                <div className="relative">
                  <input type={showToken ? "text" : "password"} value={token} onChange={e => setToken(e.target.value)}
                    placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz..."
                    className="w-full px-4 py-3 pr-10 bg-white/[0.03] border border-white/[0.06] rounded-xl text-xs text-jarvis-text-primary font-mono focus:outline-none focus:border-[#2AABEE]/30"
                    onKeyDown={e => e.key === "Enter" && connect()} />
                  <button onClick={() => setShowToken(!showToken)} className="absolute right-3 top-1/2 -translate-y-1/2">
                    {showToken ? <EyeOff className="w-4 h-4 text-jarvis-text-muted" /> : <Eye className="w-4 h-4 text-jarvis-text-muted" />}
                  </button>
                </div>
                <button onClick={connect} disabled={configuring || !token.trim()}
                  className="w-full py-2.5 rounded-xl bg-[#2AABEE] text-white text-xs font-semibold hover:bg-[#2AABEE]/90 disabled:opacity-40 flex items-center justify-center gap-2">
                  {configuring ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {configuring ? "Connecting..." : "Connect Bot"}
                </button>
              </div>
            </div>
          )}

          {/* Bot Details (when connected) */}
          {connected && (
            <>
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Bot className="w-4 h-4" /> Bot Info</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="px-4 py-3 bg-white/[0.02] rounded-xl">
                    <p className="text-[10px] text-jarvis-text-muted uppercase">Username</p>
                    <p className="text-xs text-jarvis-text-primary font-medium mt-0.5">@{data.botInfo.username}</p>
                  </div>
                  <div className="px-4 py-3 bg-white/[0.02] rounded-xl">
                    <p className="text-[10px] text-jarvis-text-muted uppercase">Bot Name</p>
                    <p className="text-xs text-jarvis-text-primary font-medium mt-0.5">{data.botInfo.first_name}</p>
                  </div>
                  <div className="px-4 py-3 bg-white/[0.02] rounded-xl">
                    <p className="text-[10px] text-jarvis-text-muted uppercase">Token</p>
                    <p className="text-xs text-jarvis-text-muted font-mono mt-0.5">{data.tokenMasked}</p>
                  </div>
                </div>
              </div>

              {/* Webhook */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Globe className="w-4 h-4" /> Webhook</h3>
                <div className="px-4 py-3 bg-white/[0.02] rounded-xl">
                  <p className="text-xs font-mono text-jarvis-text-muted break-all">{data.webhookUrl || "Not set"}</p>
                </div>
              </div>

              {/* Linked Users */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Users className="w-4 h-4" /> Linked Users ({data.linkedUsers || 0})</h3>
                {linkedUsers.length === 0 ? (
                  <p className="text-xs text-jarvis-text-muted text-center py-4">No users have linked their Telegram accounts yet</p>
                ) : (
                  <div className="space-y-1">
                    {linkedUsers.map((u: any) => (
                      <div key={u.id} className="flex items-center justify-between px-4 py-2.5 bg-white/[0.02] rounded-lg">
                        <div>
                          <span className="text-xs text-jarvis-text-primary font-medium">{u.name || u.email}</span>
                          <span className="text-[10px] text-jarvis-text-muted ml-2">@{u.telegramUsername || "—"}</span>
                        </div>
                        <span className="text-[10px] text-jarvis-text-muted">{u.telegramLinkedAt ? new Date(u.telegramLinkedAt).toLocaleDateString() : "—"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bot Link */}
              <a href={"https://t.me/" + data.botInfo.username} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2AABEE]/10 text-[#2AABEE] text-xs font-semibold hover:bg-[#2AABEE]/20 transition-colors">
                <Send className="w-4 h-4" /> Open @{data.botInfo.username} in Telegram <ExternalLink className="w-3 h-3" />
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
}
