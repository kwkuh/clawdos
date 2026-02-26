"use client";
import { useState, useEffect, useCallback } from "react";
import { Send, ExternalLink, CheckCircle, Copy, Check, Link2, Unlink, Loader2, Search, Zap, ChevronDown, ChevronRight, AlertCircle, X, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Toolkit {
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  isConnected: boolean;
  categories: string[];
}

/* ─── Toast ─── */
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 6000); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl shadow-lg max-w-md text-sm">
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1">{message}</span>
      <button onClick={onClose}><X className="w-3.5 h-3.5 text-red-400/60 hover:text-red-400" /></button>
    </motion.div>
  );
}

/* ─── Telegram Bar (collapsible, dual-mode) ─── */
function TelegramBar() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Own-bot mode state
  const [mode, setMode] = useState<"managed" | "own">("managed");
  const [botToken, setBotToken] = useState("");
  const [savingToken, setSavingToken] = useState(false);
  const [tokenSaved, setTokenSaved] = useState(false);

  const load = async () => {
    try {
      const r = await fetch("/api/telegram/status");
      const d = await r.json();
      setStatus(d);
      if (d.pendingCode) setLinkCode(d.pendingCode);
      // Load saved channel preference
      const s = await fetch("/api/settings");
      const sd = await s.json();
      if (sd.channel === "telegram-own") setMode("own");
      if (sd.telegramBotToken) setBotToken(sd.telegramBotToken);
    } catch (_e) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const botUsername = status?.botUsername || "thisisjarvisthestbot";
  const botLink = `https://t.me/${botUsername}`;
  const isConnected = status?.connected;

  const generateCode = async () => {
    setGenerating(true);
    try { const r = await fetch("/api/telegram/link", { method: "POST" }); const d = await r.json(); if (d.code) setLinkCode(d.code); } catch (_e) {}
    setGenerating(false);
  };
  const unlinkTg = async () => {
    if (!confirm("Disconnect Telegram?")) return;
    setUnlinking(true);
    try { await fetch("/api/telegram/link", { method: "DELETE" }); setLinkCode(null); await load(); } catch (_e) {}
    setUnlinking(false);
  };
  const copyBot = () => { navigator.clipboard.writeText(botLink); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const copyCodeFn = () => { if (!linkCode) return; navigator.clipboard.writeText(`/link ${linkCode}`); setCopiedCode(true); setTimeout(() => setCopiedCode(false), 2000); };

  const saveBotToken = async () => {
    setSavingToken(true);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "telegram-own", telegramBotToken: botToken }),
      });
      setTokenSaved(true);
      setTimeout(() => setTokenSaved(false), 3000);
    } catch (_e) {}
    setSavingToken(false);
  };

  const switchMode = async (newMode: "managed" | "own") => {
    setMode(newMode);
    if (newMode === "managed") {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "telegram-managed", telegramBotToken: "" }),
      });
    }
  };

  if (loading) return <div className="h-12 bg-white/[0.02] border border-white/[0.04] rounded-xl animate-pulse" />;

  return (
    <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl overflow-hidden">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors">
        <div className="w-8 h-8 rounded-lg bg-[#229ED9]/10 flex items-center justify-center flex-shrink-0">
          <Send className="w-4 h-4 text-[#229ED9]" />
        </div>
        <span className="text-sm text-white/70 font-medium">Telegram</span>
        {isConnected ? (
          <div className="flex items-center gap-1.5 ml-1">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            <span className="text-xs text-emerald-400/80">@{status?.username || "connected"}</span>
          </div>
        ) : (
          <span className="text-xs text-white/20">Not connected</span>
        )}
        <div className="ml-auto flex-shrink-0">
          {expanded ? <ChevronDown className="w-4 h-4 text-white/20" /> : <ChevronRight className="w-4 h-4 text-white/20" />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
            className="overflow-hidden">
            <div className="px-4 pb-4 border-t border-white/[0.04]">

              {/* Mode toggle */}
              <div className="flex gap-2 mt-3 mb-4">
                <button
                  onClick={() => switchMode("managed")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                    mode === "managed"
                      ? "bg-[#229ED9]/15 border border-[#229ED9]/30 text-[#229ED9]"
                      : "bg-white/[0.03] border border-white/[0.06] text-white/40 hover:text-white/60"
                  }`}
                >
                  <Send className="w-3 h-3" /> Instant (Shared Bot)
                </button>
                <button
                  onClick={() => switchMode("own")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                    mode === "own"
                      ? "bg-[#229ED9]/15 border border-[#229ED9]/30 text-[#229ED9]"
                      : "bg-white/[0.03] border border-white/[0.06] text-white/40 hover:text-white/60"
                  }`}
                >
                  <Bot className="w-3 h-3" /> Own Bot (@BotFather)
                </button>
              </div>

              {mode === "managed" ? (
                /* ── Managed / shared bot ── */
                isConnected ? (
                  <div>
                    <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-lg p-3 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span className="text-sm text-white/50">Linked as <span className="text-white/70 font-medium">@{status?.username}</span></span>
                    </div>
                    <div className="flex gap-2">
                      <a href={botLink} target="_blank" rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] text-white font-medium py-2.5 rounded-lg transition-colors text-sm">
                        <Send className="w-4 h-4" /> Open Chat <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                      <button onClick={unlinkTg} disabled={unlinking}
                        className="px-4 flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors text-sm">
                        {unlinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlink className="w-4 h-4" />}
                        <span className="hidden sm:inline">Disconnect</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3 text-sm text-white/40">
                      <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#E23D28]/15 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</span> Open the bot</div>
                      <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#E23D28]/15 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">2</span> Send /start</div>
                      <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#E23D28]/15 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">3</span> Send link code</div>
                    </div>
                    <div className="flex gap-2">
                      <a href={botLink} target="_blank" rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] text-white font-medium py-2.5 rounded-lg transition-colors text-sm">
                        <Send className="w-4 h-4" /> Open @{botUsername} <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                      <button onClick={copyBot} className="px-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-lg transition-colors">
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white/40" />}
                      </button>
                    </div>
                    {linkCode ? (
                      <div className="border border-dashed border-white/[0.08] rounded-lg p-3">
                        <div className="text-xs text-white/30 mb-2">Send this to the bot:</div>
                        <div className="flex gap-2">
                          <div className="flex-1 bg-white/[0.04] border border-white/[0.06] rounded-md px-3 py-2 font-mono text-base tracking-widest text-center text-white/80">/link {linkCode}</div>
                          <button onClick={copyCodeFn} className="px-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-md transition-colors">
                            {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white/40" />}
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[11px] text-white/20">Expires in 10 min</span>
                          <button onClick={generateCode} className="text-[11px] text-[#E23D28] hover:underline">New code</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={generateCode} disabled={generating}
                        className="w-full flex items-center justify-center gap-2 bg-[#E23D28] hover:bg-[#F04E3A] text-white font-medium py-2.5 rounded-lg transition-colors text-sm">
                        {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />} Generate Link Code
                      </button>
                    )}
                  </div>
                )
              ) : (
                /* ── Own bot mode ── */
                <div className="space-y-3">
                  <p className="text-xs text-white/30">
                    Open Telegram -> <span className="text-white/50">@BotFather</span> -> /newbot -> copy the token below.
                  </p>
                  <div>
                    <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1.5">Bot Token</label>
                    <input
                      type="password"
                      value={botToken}
                      onChange={e => setBotToken(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-sm text-white/80 placeholder-white/15 focus:outline-none focus:border-white/[0.12] transition-colors font-mono"
                      placeholder="1234567890:ABCdefGHI..."
                    />
                  </div>
                  <button
                    onClick={saveBotToken}
                    disabled={savingToken || botToken.trim().length < 10}
                    className="w-full flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] disabled:opacity-40 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
                  >
                    {savingToken ? <Loader2 className="w-4 h-4 animate-spin" /> : tokenSaved ? <Check className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    {tokenSaved ? "Saved!" : "Save Bot Token"}
                  </button>
                  {tokenSaved && (
                    <p className="text-xs text-emerald-400/70 text-center">Token saved. Your agent will now use your personal bot.</p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Apps Grid ─── */
function AppsGrid() {
  const [toolkits, setToolkits] = useState<Toolkit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  const fetchToolkits = useCallback(async (q?: string) => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      const res = await fetch(`/api/composio/toolkits?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || `Error ${res.status}`);
      setToolkits(data.toolkits || []);
    } catch (e: any) { setError(e.message); setToolkits([]); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchToolkits(); }, [fetchToolkits]);
  useEffect(() => { const t = setTimeout(() => fetchToolkits(search), 400); return () => clearTimeout(t); }, [search, fetchToolkits]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const connected = p.get("connected");
    if (connected) {
      fetchToolkits(search);
      setToast(`✅ ${connected} connected successfully!`);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const connect = async (slug: string) => {
    setConnecting(slug);
    try {
      const res = await fetch("/api/composio/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolkit: slug }),
      });
      const data = await res.json();
      if (!res.ok) { setToast(data.error || data.detail || `Failed to connect (${res.status})`); setConnecting(null); return; }
      if (data.redirectUrl) { window.location.href = data.redirectUrl; }
      else { setToast("No redirect URL received. This app may not support OAuth."); setConnecting(null); }
    } catch (e: any) { setToast(e.message || "Network error"); setConnecting(null); }
  };

  const disconnect = async (slug: string) => {
    setDisconnecting(slug);
    try {
      const res = await fetch("/api/composio/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolkit: slug }),
      });
      const data = await res.json();
      if (!res.ok) { setToast(data.error || data.detail || `Failed to disconnect (${res.status})`); }
      else { setToolkits(prev => prev.map(tk => tk.slug === slug ? { ...tk, isConnected: false } : tk)); }
    } catch (e: any) { setToast(e.message || "Network error"); } finally { setDisconnecting(null); }
  };

  const connected = toolkits.filter(t => t.isConnected);
  const available = toolkits.filter(t => !t.isConnected);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#E23D28]" />
          <h2 className="text-base font-semibold text-white/90">Apps</h2>
          {toolkits.length > 0 && <span className="text-[11px] text-white/20 bg-white/[0.03] border border-white/[0.04] px-2 py-0.5 rounded-full">{toolkits.length}</span>}
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/15" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search 800+ apps (min 3 chars)..."
            className="w-full bg-white/[0.02] border border-white/[0.04] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-white/15 focus:outline-none focus:border-white/[0.08] transition-colors" />
        </div>
      </div>

      {error && <div className="flex items-center gap-2 text-xs text-red-400/60 mb-3"><AlertCircle className="w-3.5 h-3.5" />{error}</div>}

      {/* Connected apps */}
      {connected.length > 0 && (
        <div className="mb-4">
          <p className="text-[10px] text-white/20 uppercase tracking-widest mb-2">Connected</p>
          <div className="flex flex-wrap gap-2">
            {connected.map(tk => (
              <div key={tk.slug} className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/10 rounded-lg px-3 py-1.5">
                {tk.logo ? <img src={tk.logo} alt={tk.name} className="w-4 h-4 rounded object-contain" /> : <div className="w-4 h-4 rounded bg-white/[0.06] flex items-center justify-center text-[8px] font-bold text-white/30">{(tk.name || "?")[0]}</div>}
                <span className="text-xs text-white/60 font-medium">{tk.name}</span>
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <button onClick={() => disconnect(tk.slug)} disabled={disconnecting === tk.slug}
                  className="text-white/20 hover:text-red-400 transition-colors ml-1">
                  {disconnecting === tk.slug ? <Loader2 className="w-3 h-3 animate-spin" /> : <span className="text-xs">&times;</span>}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All apps */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-white/15">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /><span className="text-sm">Loading apps...</span>
        </div>
      ) : available.length === 0 && connected.length === 0 ? (
        <div className="text-center py-12 text-white/15 text-sm">{error ? "Could not load apps" : "No apps found"}</div>
      ) : (
        <div className="flex-1 overflow-y-auto -mx-1 px-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {available.map(tk => (
              <button key={tk.slug} onClick={() => connect(tk.slug)} disabled={connecting === tk.slug}
                className="flex flex-col items-center gap-2 p-3 bg-white/[0.015] border border-white/[0.03] rounded-xl hover:bg-white/[0.03] hover:border-white/[0.07] transition-all group disabled:opacity-50 text-center">
                {tk.logo ? (
                  <img src={tk.logo} alt={tk.name} className="w-8 h-8 rounded-lg object-contain group-hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center text-white/25 text-xs font-bold group-hover:bg-white/[0.06] transition-colors">{(tk.name || "?")[0]}</div>
                )}
                <div className="w-full min-w-0">
                  <p className="text-[11px] text-white/60 font-medium truncate">{tk.name}</p>
                </div>
                {connecting === tk.slug && <Loader2 className="w-3 h-3 text-white/20 animate-spin" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Page ─── */
export default function ConnectionsPage() {
  return (
    <div className="h-full flex flex-col bg-[#0A0A0F] text-white overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0 max-w-5xl w-full mx-auto p-4 sm:p-6">
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h1 className="text-lg sm:text-xl font-semibold text-white/90">Connections</h1>
          <p className="text-white/25 text-xs sm:text-sm mt-0.5">Connect your agent to platforms and apps</p>
        </div>
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <TelegramBar />
        </div>
        <AppsGrid />
      </div>
    </div>
  );
}
