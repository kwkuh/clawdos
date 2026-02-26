"use client";

import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage } from "@/components/chat/message";
import { ModelSelector } from "@/components/chat/model-selector";
import { Sparkles, Activity, MessageSquare, Link2, Zap, Clock, ArrowRight } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  isStreaming?: boolean;
}

function StatusCard({ icon: Icon, label, value, sub, accent }: { icon: any; label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4 hover:border-white/[0.08] transition-all group">
      <div className="flex items-center gap-2.5 mb-3">
        <div className={`w-8 h-8 rounded-lg ${accent ? "bg-[#E23D28]/8 border-[#E23D28]/15" : "bg-white/[0.03] border-white/[0.06]"} border flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${accent ? "text-[#E23D28]" : "text-white/25"}`} />
        </div>
        <span className="text-[11px] text-white/30 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-xl font-semibold text-white/80 tracking-tight">{value}</div>
      {sub && <div className="text-[11px] text-white/20 mt-0.5">{sub}</div>}
    </div>
  );
}

function QuickAction({ icon: Icon, label, desc, href, onClick }: { icon: any; label: string; desc: string; href?: string; onClick?: () => void }) {
  const Comp = href ? "a" : "button";
  const props = href ? { href } : { onClick };
  return (
    <Comp {...(props as any)} className="flex items-center gap-3 px-4 py-3 bg-white/[0.015] border border-white/[0.04] rounded-xl hover:bg-white/[0.03] hover:border-white/[0.08] transition-all group text-left w-full">
      <div className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-center flex-shrink-0 group-hover:border-white/[0.1] transition-colors">
        <Icon className="w-4 h-4 text-white/30 group-hover:text-white/50 transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-white/70 font-medium">{label}</div>
        <div className="text-[11px] text-white/25">{desc}</div>
      </div>
      <ArrowRight className="w-3.5 h-3.5 text-white/10 group-hover:text-white/30 transition-colors flex-shrink-0" />
    </Comp>
  );
}

function MissionControl({ onStartChat }: { onStartChat: (msg: string) => void }) {
  const { data: session } = useSession();
  const [stats, setStats] = useState({ messages: 0, connections: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [credRes, convRes] = await Promise.all([
          fetch("/api/credits").then(r => r.ok ? r.json() : null),
          fetch("/api/conversations").then(r => r.ok ? r.json() : null),
        ]);
        const convs = convRes ? (Array.isArray(convRes) ? convRes : convRes.conversations || []) : [];
        setStats({
          messages: credRes?.trialUsed || 0,
          connections: convs.length,
        });
      } catch (_e) {}
    };
    fetchStats();
  }, []);

  const firstName = session?.user?.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Greeting */}
        <div className="mb-10">
          <h1 className="text-[28px] font-semibold text-white/90 tracking-tight mb-1" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
            {greeting}, <span className="italic">{firstName}</span>
          </h1>
          <p className="text-sm text-white/25">Your agent is online and ready.</p>
        </div>

        {/* Status Grid */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <StatusCard icon={Activity} label="Status" value="Online" sub="Agent operational" accent />
          <StatusCard icon={MessageSquare} label="Messages" value={String(stats.messages)} sub="This session" />
          <StatusCard icon={Link2} label="Conversations" value={String(stats.connections)} sub="Total threads" />
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-[10px] text-white/20 uppercase tracking-widest mb-3 px-1">Quick actions</h3>
          <div className="space-y-2">
            <QuickAction icon={Sparkles} label="Start a conversation" desc="Ask anything  -  code, analysis, writing, research" onClick={() => onStartChat("")} />
            <QuickAction icon={Link2} label="Connect an app" desc="Link Gmail, Slack, GitHub, and 800+ more" href="/connections" />
            <QuickAction icon={Clock} label="View history" desc="Browse past conversations" href="/history" />
          </div>
        </div>

        {/* Suggested prompts */}
        <div>
          <h3 className="text-[10px] text-white/20 uppercase tracking-widest mb-3 px-1">Try asking</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Summarize my unread emails",
              "Draft a weekly report",
              "Analyze this CSV data",
              "Create a meeting agenda",
            ].map((prompt) => (
              <button key={prompt} onClick={() => onStartChat(prompt)}
                className="text-left px-4 py-3 bg-white/[0.015] border border-white/[0.04] rounded-xl hover:bg-white/[0.03] hover:border-white/[0.08] transition-all">
                <span className="text-xs text-white/40 leading-relaxed">{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const conversationId = searchParams.get("c");

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState("auto");
  const [currentConvId, setCurrentConvId] = useState<string | null>(conversationId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setCurrentConvId(conversationId);
    if (!conversationId) setMessages([]);
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    fetch(`/api/conversations/${conversationId}/messages`)
      .then((r) => r.ok ? r.json() : { messages: [] })
      .then((data) => {
        const msgs = data.messages || data || [];
        if (Array.isArray(msgs)) {
          setMessages(msgs.map((m: any) => ({ id: m.id, role: m.role, content: m.content, model: m.model })));
        }
      })
      .catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMsg: Message = { id: `user_${Date.now()}`, role: "user", content };
    const assistantId = `asst_${Date.now()}`;
    const assistantMsg: Message = { id: assistantId, role: "assistant", content: "", isStreaming: true };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsLoading(true);
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, conversationId: currentConvId || undefined }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        // Handle billing-related errors specially
        if (err.code === "NO_TRIAL" || err.code === "TRIAL_EXPIRED" || err.code === "NO_CREDITS") {
          setMessages((prev) => prev.map((m) => m.id === assistantId ? {
            ...m,
            content: err.code === "NO_TRIAL"
              ? "⚠️ No trial active. Enter a referral code or [choose a plan](/billing) to get started."
              : err.code === "TRIAL_EXPIRED"
              ? "⚠️ Trial messages used up. [Choose a plan](/billing) to continue."
              : "⚠️ Insufficient credits. [Top up your balance](/billing) to continue.",
            isStreaming: false
          } : m));
          setIsLoading(false);
          return;
        }
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      if (!res.body) throw new Error("No response stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        for (const line of text.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));

            if (parsed.type === "meta" && parsed.conversationId) {
              setCurrentConvId(parsed.conversationId);
              router.replace(`/chat?c=${parsed.conversationId}`, { scroll: false });
            }

            if (parsed.type === "chunk" && parsed.content) {
              fullContent += parsed.content;
              setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: fullContent } : m));
            }

            if (parsed.type === "error") {
              setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: "Error: " + parsed.content, isStreaming: false } : m));
            }

            if (parsed.type === "done") {
              setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, isStreaming: false } : m));
            }
          } catch (_e) {}
        }
      }

      setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: fullContent || m.content, isStreaming: false } : m));
    } catch (e: any) {
      if (e.name !== "AbortError") {
        setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: "Error: " + e.message, isStreaming: false } : m));
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, currentConvId, router]);

  return (
    <div className="flex flex-col h-full bg-[#0A0A0F]">
      {/* Top command bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/[0.04]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] text-white/30 font-medium">Online</span>
          </div>
          <div className="w-px h-3 bg-white/[0.06]" />
          <span className="text-[13px] text-white/60 font-medium">Jarvis.md</span>
        </div>
        <ModelSelector selected={model} onSelect={setModel} />
      </div>

      {/* Content */}
      {messages.length === 0 ? (
        <MissionControl onStartChat={sendMessage} />
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} model={msg.model} isStreaming={msg.isStreaming} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      <ChatInput onSend={sendMessage} isLoading={isLoading} />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-full bg-[#0A0A0F]">
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#E23D28]/50 rounded-full animate-spin" />
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
