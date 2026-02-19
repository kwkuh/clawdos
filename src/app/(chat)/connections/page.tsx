"use client";
import { useEffect, useState } from "react";
import { MessageCircle, Link2, Unlink, Copy, Check, Loader2, RefreshCw } from "lucide-react";

export default function ConnectionsPage() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const loadStatus = () => {
    fetch("/api/telegram/status").then(r => r.json()).then(d => { setStatus(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { loadStatus(); }, []);

  const generateCode = async () => {
    setLinking(true);
    const res = await fetch("/api/telegram/link", { method: "POST" });
    const data = await res.json();
    if (data.code) {
      setCode(data.code);
      setStatus((s: any) => ({ ...s, pendingCode: data.code }));
    }
    setLinking(false);
  };

  const disconnect = async () => {
    setUnlinking(true);
    await fetch("/api/telegram/link", { method: "DELETE" });
    setStatus({ connected: false, username: null, linkedAt: null, pendingCode: null });
    setCode("");
    setUnlinking(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code || status?.pendingCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  const displayCode = code || status?.pendingCode;

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-jarvis-text-primary">Connections</h1>
        <p className="text-jarvis-text-secondary text-sm mt-1">Connect external channels to your AI agent</p>
      </div>

      {/* Telegram Card */}
      <div className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-jarvis-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2AABEE]/10 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-[#2AABEE]" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-jarvis-text-primary">Telegram</h2>
              <p className="text-xs text-jarvis-text-muted">Chat with your AI agent via Telegram</p>
            </div>
            {status?.connected && (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">Connected</span>
            )}
          </div>
        </div>

        <div className="p-6">
          {status?.connected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-white/[0.03] rounded-xl">
                <div className="w-8 h-8 rounded-full bg-[#2AABEE]/10 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-[#2AABEE]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-jarvis-text-primary">
                    {status.username ? "@" + status.username : "Telegram User"}
                  </p>
                  <p className="text-xs text-jarvis-text-muted">
                    Connected {status.linkedAt ? new Date(status.linkedAt).toLocaleDateString() : ""}
                  </p>
                </div>
              </div>
              <div className="p-4 bg-white/[0.03] rounded-xl">
                <p className="text-sm text-jarvis-text-secondary mb-2">Conversations sync automatically between web and Telegram.</p>
                <p className="text-xs text-jarvis-text-muted">Messages sent via Telegram appear in your web chat history.</p>
              </div>
              <button onClick={disconnect} disabled={unlinking}
                className="flex items-center gap-2 px-4 py-2 text-red-400 border border-red-400/20 rounded-xl text-sm hover:bg-red-400/10 transition-all">
                {unlinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlink className="w-4 h-4" />}
                Disconnect Telegram
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-jarvis-text-primary">How to connect:</h3>
                <div className="space-y-2">
                  {[
                    'Click "Generate Code" below to get a 6-digit link code',
                    "Open the Jarvis bot on Telegram",
                    "Send: /link YOUR_CODE",
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm">
                      <span className="w-6 h-6 rounded-full bg-jarvis-accent/10 text-jarvis-accent flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                      <span className="text-jarvis-text-secondary">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {displayCode ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-4 bg-white/[0.04] rounded-xl border border-jarvis-border">
                    <div className="flex-1">
                      <p className="text-xs text-jarvis-text-muted mb-1">Your link code:</p>
                      <p className="text-2xl font-mono font-bold tracking-[0.3em] text-jarvis-text-primary">{displayCode}</p>
                    </div>
                    <button onClick={copyCode} className="p-2 hover:bg-white/[0.06] rounded-lg transition-all">
                      {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5 text-jarvis-text-muted" />}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={generateCode} disabled={linking}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-jarvis-text-muted hover:text-jarvis-text-secondary border border-jarvis-border rounded-lg hover:bg-white/[0.04] transition-all">
                      <RefreshCw className="w-3 h-3" /> New Code
                    </button>
                    <button onClick={loadStatus}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-jarvis-text-muted hover:text-jarvis-text-secondary border border-jarvis-border rounded-lg hover:bg-white/[0.04] transition-all">
                      <RefreshCw className="w-3 h-3" /> Check Status
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={generateCode} disabled={linking}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#2AABEE] text-white rounded-xl text-sm font-medium hover:bg-[#2AABEE]/90 transition-all">
                  {linking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  Generate Link Code
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="mt-4 glass p-4 rounded-xl flex items-center gap-3">
        <span className="text-sm">💬</span>
        <div>
          <p className="text-sm text-jarvis-text-secondary">More channels coming soon</p>
          <p className="text-xs text-jarvis-text-muted">WhatsApp, Discord, Slack</p>
        </div>
      </div>
    </div>
  );
}
