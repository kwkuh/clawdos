"use client";
import { useState, useEffect, useCallback } from "react";
import { Send, ExternalLink, CheckCircle, Bot, Smartphone, Copy, Check, MessageCircle, Link2, Unlink, Loader2, Search, Zap, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface Toolkit {
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  isConnected: boolean;
  categories: string[];
}

function ComposioAppsSection() {
  const [toolkits, setToolkits] = useState<Toolkit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  const fetchToolkits = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      const res = await fetch(`/api/composio/toolkits?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || "Failed");
      setToolkits(data.toolkits || []);
    } catch (e: any) {
      console.error(e);
      setError(e.message);
      setToolkits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchToolkits(); }, [fetchToolkits]);
  useEffect(() => { const t = setTimeout(() => fetchToolkits(search), 400); return () => clearTimeout(t); }, [search, fetchToolkits]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("connected")) { fetchToolkits(search); window.history.replaceState({}, "", window.location.pathname); }
  }, []);

  const connect = async (slug: string) => {
    setConnecting(slug);
    try {
      const res = await fetch("/api/composio/connect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolkit: slug }) });
      const data = await res.json();
      if (data.redirectUrl) window.location.href = data.redirectUrl;
      else setConnecting(null);
    } catch { setConnecting(null); }
  };

  const disconnect = async (slug: string) => {
    setDisconnecting(slug);
    try {
      await fetch("/api/composio/disconnect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolkit: slug }) });
      setToolkits((prev) => prev.map((tk) => (tk.slug === slug ? { ...tk, isConnected: false } : tk)));
    } catch {} finally { setDisconnecting(null); }
  };

  const connected = toolkits.filter((t) => t.isConnected);
  const available = toolkits.filter((t) => !t.isConnected);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white font-semibold text-base sm:text-lg flex items-center gap-2"><Zap className="w-5 h-5 text-[#E23D28]" />Connected Apps</h2>
          <p className="text-white/40 text-xs sm:text-sm mt-0.5">Connect any app — your agent uses them directly.</p>
        </div>
        {toolkits.length > 0 && <span className="text-xs text-white/30 bg-white/[0.03] border border-white/[0.06] px-2.5 py-1 rounded-full hidden sm:inline">{toolkits.length} apps</span>}
      </div>

      {connected.length > 0 && (
        <div className="space-y-2 mb-4">
          <p className="text-white/30 text-xs uppercase tracking-wider font-medium">Active</p>
          {connected.map((tk) => (
            <div key={tk.slug} className="flex items-center justify-between bg-white/[0.03] border border-green-500/10 rounded-xl px-3 sm:px-4 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {tk.logo ? <img src={tk.logo} alt={tk.name} className="w-6 h-6 rounded-lg object-contain flex-shrink-0" /> : <div className="w-6 h-6 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/40 text-[10px] font-bold flex-shrink-0">{tk.name[0]}</div>}
                <span className="text-white text-sm font-medium truncate">{tk.name}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="hidden sm:flex items-center gap-1 text-xs text-green-400"><CheckCircle className="w-3.5 h-3.5" />Connected</span>
                <button onClick={() => disconnect(tk.slug)} disabled={disconnecting === tk.slug} className="text-xs text-white/30 hover:text-red-400 transition-colors">{disconnecting === tk.slug ? "…" : "×"}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 800+ apps…"
          className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/10 transition-colors" />
      </div>

      {error && <div className="text-xs text-red-400/70 mb-3 px-1">API: {error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-8 text-white/20"><Loader2 className="w-5 h-5 animate-spin mr-2" /><span className="text-sm">Loading…</span></div>
      ) : available.length === 0 && connected.length === 0 ? (
        <div className="text-center py-8 text-white/20 text-sm">{error ? "Could not load apps" : "No apps found"}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {available.slice(0, 40).map((tk) => (
            <button key={tk.slug} onClick={() => connect(tk.slug)} disabled={connecting === tk.slug}
              className="flex items-center gap-2.5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.04] hover:border-white/[0.08] rounded-xl px-3 py-2.5 text-left transition-all group disabled:opacity-60">
              {tk.logo ? <img src={tk.logo} alt={tk.name} className="w-6 h-6 rounded-lg object-contain flex-shrink-0" /> : <div className="w-6 h-6 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/40 text-[10px] font-bold flex-shrink-0">{tk.name[0]}</div>}
              <div className="flex-1 min-w-0">
                <p className="text-white/80 text-sm font-medium truncate">{tk.name}</p>
                <p className="text-white/30 text-[11px] truncate">{tk.description}</p>
              </div>
              {connecting === tk.slug ? <Loader2 className="w-3.5 h-3.5 text-white/30 animate-spin flex-shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/40 transition-colors flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}
      {available.length > 40 && <p className="text-center text-white/30 text-xs mt-3">Showing 40 of {available.length} — search to narrow down</p>}
    </motion.div>
  );
}

export default function ConnectionsPage() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const load = async () => {
    try { const r = await fetch("/api/telegram/status"); const d = await r.json(); setStatus(d); if (d.pendingCode) setLinkCode(d.pendingCode); } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const botUsername = status?.botUsername || "JarvisMDbetabot";
  const botLink = `https://t.me/${botUsername}`;
  const isConnected = status?.connected;

  const generateCode = async () => {
    setGenerating(true);
    try { const r = await fetch("/api/telegram/link", { method: "POST" }); const d = await r.json(); if (d.code) setLinkCode(d.code); } catch {}
    setGenerating(false);
  };
  const unlinkTg = async () => {
    if (!confirm("Disconnect Telegram?")) return;
    setUnlinking(true);
    try { await fetch("/api/telegram/link", { method: "DELETE" }); setLinkCode(null); await load(); } catch {}
    setUnlinking(false);
  };
  const copyBot = () => { navigator.clipboard.writeText(botLink); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const copyCodeFn = () => { if (!linkCode) return; navigator.clipboard.writeText(`/link ${linkCode}`); setCopiedCode(true); setTimeout(() => setCopiedCode(false), 2000); };

  if (loading) return <div className="min-h-screen bg-[#060808] text-white flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-white/30" /></div>;

  return (
    <div className="min-h-screen bg-[#060808] text-white p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-semibold mb-1">Channels</h1>
          <p className="text-white/40 text-sm">Connect your agent to external platforms</p>
        </div>

        {/* Side-by-side layout on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Telegram Card */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 sm:p-6 self-start">
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#229ED9]/15 flex items-center justify-center"><Send className="w-5 h-5 sm:w-6 sm:h-6 text-[#229ED9]" /></div>
                <div><div className="font-semibold text-sm sm:text-base">Telegram</div><div className="text-xs sm:text-sm text-white/40">Chat via Telegram</div></div>
              </div>
              {isConnected ? (
                <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-2.5 py-1"><div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /><span className="text-xs text-green-400 font-medium">Connected</span></div>
              ) : (
                <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full px-2.5 py-1"><span className="text-xs text-white/40">Not connected</span></div>
              )}
            </div>

            {isConnected ? (
              <div>
                <div className="bg-green-500/5 border border-green-500/15 rounded-xl p-3 sm:p-4 mb-4">
                  <div className="flex items-center gap-2 mb-1"><CheckCircle className="w-4 h-4 text-green-400" /><span className="text-sm font-medium text-green-300">Telegram linked</span></div>
                  <div className="text-sm text-white/50">Connected as <span className="text-white/70 font-medium">@{status?.username || "unknown"}</span></div>
                </div>
                <div className="flex gap-2">
                  <a href={botLink} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] text-white font-medium py-2.5 sm:py-3 rounded-xl transition-colors text-sm"><Send className="w-4 h-4" />Open @{botUsername}</a>
                  <button onClick={unlinkTg} disabled={unlinking} className="px-3 sm:px-4 flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl transition-colors text-sm">{unlinking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlink className="w-4 h-4" />}<span className="hidden sm:inline">Disconnect</span></button>
                </div>
              </div>
            ) : (
              <div>
                <div className="bg-white/[0.02] rounded-xl p-3 sm:p-4 mb-4">
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-3">How to connect</div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5"><div className="w-5 h-5 rounded-full bg-[#E23D28]/20 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</div><span className="text-sm text-white/60">Open @{botUsername} on Telegram</span></div>
                    <div className="flex items-center gap-2.5"><div className="w-5 h-5 rounded-full bg-[#E23D28]/20 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">2</div><span className="text-sm text-white/60">Send /start to the bot</span></div>
                    <div className="flex items-center gap-2.5"><div className="w-5 h-5 rounded-full bg-[#E23D28]/20 text-[#E23D28] text-[10px] font-bold flex items-center justify-center flex-shrink-0">3</div><span className="text-sm text-white/60">Generate link code & send to bot</span></div>
                  </div>
                </div>
                <div className="flex gap-2 mb-4">
                  <a href={botLink} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] text-white font-medium py-2.5 rounded-xl transition-colors text-sm"><Send className="w-4 h-4" />Open @{botUsername}<ExternalLink className="w-3.5 h-3.5 opacity-70" /></a>
                  <button onClick={copyBot} className="px-3 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] rounded-xl transition-colors">{copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/60" />}</button>
                </div>
                <div className="border border-dashed border-white/[0.1] rounded-xl p-3 sm:p-4">
                  <div className="text-sm font-medium text-white/70 mb-3">Link your account</div>
                  {linkCode ? (
                    <div>
                      <div className="text-xs text-white/40 mb-2">Send this command to the bot:</div>
                      <div className="flex gap-2">
                        <div className="flex-1 bg-white/[0.06] border border-white/[0.08] rounded-lg px-3 sm:px-4 py-2.5 font-mono text-base sm:text-lg tracking-widest text-center text-white/90">/link {linkCode}</div>
                        <button onClick={copyCodeFn} className="px-3 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg transition-colors">{copiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/60" />}</button>
                      </div>
                      <div className="flex items-center justify-between mt-2"><span className="text-xs text-white/30">Expires in 10 min</span><button onClick={generateCode} className="text-xs text-[#E23D28] hover:underline">New code</button></div>
                    </div>
                  ) : (
                    <button onClick={generateCode} disabled={generating} className="w-full flex items-center justify-center gap-2 bg-[#E23D28] hover:bg-[#F04E3A] text-white font-medium py-2.5 rounded-xl transition-colors text-sm">{generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}Generate Link Code</button>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          {/* Composio Apps */}
          <ComposioAppsSection />
        </div>
      </div>
    </div>
  );
}
