"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  MessageCircle, Zap, CheckCircle, XCircle, Search,
  ExternalLink, Loader2, AlertCircle, ChevronRight, Link as LinkIcon,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TelegramStatus {
  linked: boolean;
  telegramUsername?: string;
  botUsername?: string;
  botEnabled?: boolean;
}

interface Toolkit {
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  isConnected: boolean;
  categories: string[];
}

// ─── Telegram Section ─────────────────────────────────────────────────────────

function TelegramSection() {
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [loadingCode, setLoadingCode] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/telegram/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(console.error);
  }, []);

  const generateCode = async () => {
    setLoadingCode(true);
    try {
      const res = await fetch("/api/telegram/generate-link-code", { method: "POST" });
      const data = await res.json();
      if (data.code) setLinkCode(data.code);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCode(false);
    }
  };

  const disconnect = async () => {
    setDisconnecting(true);
    try {
      await fetch("/api/telegram/unlink", { method: "POST" });
      setStatus((s) => s ? { ...s, linked: false, telegramUsername: undefined } : s);
    } catch (e) {
      console.error(e);
    } finally {
      setDisconnecting(false);
    }
  };

  const copyCommand = () => {
    navigator.clipboard.writeText(`/link ${linkCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#229ED9]/10 flex items-center justify-center flex-shrink-0">
          <MessageCircle className="w-6 h-6 text-[#229ED9]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-white font-medium">Telegram</h3>
            {status?.linked && (
              <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">
                Connected
              </span>
            )}
          </div>
          <p className="text-white/40 text-sm mb-4">
            Chat with your Jarvis agent via Telegram — share context between web and mobile.
          </p>

          {status?.linked ? (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm text-white/60">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>Linked as <strong className="text-white">@{status.telegramUsername}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                {status.botUsername && (
                  <a
                    href={`https://t.me/${status.botUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-[#229ED9] hover:text-[#229ED9]/80 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open @{status.botUsername}
                  </a>
                )}
                <button
                  onClick={disconnect}
                  disabled={disconnecting}
                  className="text-sm text-red-400/70 hover:text-red-400 transition-colors"
                >
                  {disconnecting ? "Disconnecting…" : "Disconnect"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {!linkCode ? (
                <button
                  onClick={generateCode}
                  disabled={loadingCode || !status?.botEnabled}
                  className="flex items-center gap-2 px-4 py-2 bg-[#229ED9]/10 hover:bg-[#229ED9]/20 border border-[#229ED9]/20 text-[#229ED9] rounded-full text-sm font-medium transition-all disabled:opacity-40"
                >
                  {loadingCode ? <Loader2 className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4" />}
                  Generate Link Code
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-white/40 text-xs">
                    Send this command to{" "}
                    {status?.botUsername ? (
                      <a href={`https://t.me/${status.botUsername}`} target="_blank" rel="noopener noreferrer" className="text-[#229ED9]">
                        @{status.botUsername}
                      </a>
                    ) : "your Jarvis bot"}{" "}
                    on Telegram:
                  </p>
                  <button
                    onClick={copyCommand}
                    className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl text-sm font-mono text-white/80 transition-all"
                  >
                    <span>/link {linkCode}</span>
                    <span className="text-xs text-white/30 ml-2">{copied ? "Copied!" : "Click to copy"}</span>
                  </button>
                  <p className="text-white/30 text-xs">Code expires in 10 minutes.</p>
                </div>
              )}

              {!status?.botEnabled && (
                <p className="text-amber-400/60 text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Telegram bot not configured. Enable it in Admin → Channels.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Composio Apps Section ────────────────────────────────────────────────────

function ComposioAppsSection() {
  const [toolkits, setToolkits] = useState<Toolkit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  const fetchToolkits = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      const res = await fetch(`/api/composio/toolkits?${params}`);
      const data = await res.json();
      setToolkits(data.toolkits || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchToolkits();
  }, [fetchToolkits]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => fetchToolkits(search), 400);
    return () => clearTimeout(t);
  }, [search, fetchToolkits]);

  // Handle callback after OAuth
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("connected");
    if (connected) {
      fetchToolkits(search);
      window.history.replaceState({}, "", "/connections");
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
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    } catch (e) {
      console.error(e);
      setConnecting(null);
    }
  };

  const disconnect = async (slug: string, connectionId?: string) => {
    if (!connectionId) return;
    setDisconnecting(slug);
    try {
      await fetch("/api/composio/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId }),
      });
      setToolkits((prev) =>
        prev.map((tk) => (tk.slug === slug ? { ...tk, isConnected: false } : tk))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setDisconnecting(null);
    }
  };

  const connected = toolkits.filter((t) => t.isConnected);
  const available = toolkits.filter((t) => !t.isConnected);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#E23D28]" />
            Connected Apps
          </h2>
          <p className="text-white/40 text-sm mt-0.5">
            Connect any app — your agent uses them directly in conversations.
          </p>
        </div>
        <span className="text-xs text-white/30 bg-white/[0.03] border border-white/[0.06] px-3 py-1 rounded-full">
          {toolkits.length} apps available
        </span>
      </div>

      {/* Connected apps */}
      {connected.length > 0 && (
        <div className="space-y-2">
          <p className="text-white/30 text-xs uppercase tracking-wider font-medium">Active</p>
          <div className="grid gap-2">
            {connected.map((tk) => (
              <div
                key={tk.slug}
                className="flex items-center justify-between bg-white/[0.03] border border-green-500/10 rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {tk.logo ? (
                    <img src={tk.logo} alt={tk.name} className="w-7 h-7 rounded-lg object-contain" />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/40 text-xs font-bold">
                      {tk.name[0]}
                    </div>
                  )}
                  <div>
                    <p className="text-white text-sm font-medium">{tk.name}</p>
                    <p className="text-white/30 text-xs line-clamp-1">{tk.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-green-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Connected
                  </span>
                  <button
                    onClick={() => disconnect(tk.slug)}
                    disabled={disconnecting === tk.slug}
                    className="text-xs text-white/30 hover:text-red-400 transition-colors"
                  >
                    {disconnecting === tk.slug ? "…" : "Disconnect"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search 800+ apps — Gmail, Slack, Notion, GitHub…"
          className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/10 transition-colors"
        />
      </div>

      {/* Available apps grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-white/20">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          <span className="text-sm">Loading apps…</span>
        </div>
      ) : available.length === 0 && connected.length === 0 ? (
        <div className="text-center py-12 text-white/20 text-sm">No apps found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {available.slice(0, 40).map((tk) => (
            <button
              key={tk.slug}
              onClick={() => connect(tk.slug)}
              disabled={connecting === tk.slug}
              className="flex items-center gap-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.04] hover:border-white/[0.08] rounded-xl px-4 py-3 text-left transition-all group disabled:opacity-60"
            >
              {tk.logo ? (
                <img src={tk.logo} alt={tk.name} className="w-7 h-7 rounded-lg object-contain flex-shrink-0" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/40 text-xs font-bold flex-shrink-0">
                  {tk.name[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white/80 text-sm font-medium truncate">{tk.name}</p>
                <p className="text-white/30 text-xs truncate">{tk.description}</p>
              </div>
              {connecting === tk.slug ? (
                <Loader2 className="w-4 h-4 text-white/30 animate-spin flex-shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}

      {available.length > 40 && (
        <p className="text-center text-white/30 text-xs">
          Showing 40 of {available.length} — search to narrow down
        </p>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ConnectionsPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
      </div>
    );
  }

  if (!session) {
    if (typeof window !== "undefined") window.location.href = "/login";
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-semibold text-white">Connections</h1>
          <p className="text-white/40 mt-1 text-sm">
            Link external apps so your agent can act on your behalf.
          </p>
        </div>

        {/* Telegram — preserved as-is */}
        <TelegramSection />

        {/* Composio Apps */}
        <ComposioAppsSection />
      </div>
    </div>
  );
}
