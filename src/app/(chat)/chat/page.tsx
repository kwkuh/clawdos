"use client";

import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage } from "@/components/chat/message";
import { ModelSelector } from "@/components/chat/model-selector";
import { Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  isStreaming?: boolean;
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

  // Sync conversationId from URL
  useEffect(() => {
    setCurrentConvId(conversationId);
    if (!conversationId) setMessages([]);
  }, [conversationId]);

  // Load conversation messages from DB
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
      // Send to API — API handles conversation creation + message saving
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          conversationId: currentConvId || undefined,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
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
              // Auto-created conversation — update URL
              setCurrentConvId(parsed.conversationId);
              router.replace(`/chat?c=${parsed.conversationId}`, { scroll: false });
            }

            if (parsed.type === "chunk" && parsed.content) {
              fullContent += parsed.content;
              setMessages((prev) =>
                prev.map((m) => m.id === assistantId ? { ...m, content: fullContent } : m)
              );
            }

            if (parsed.type === "error") {
              setMessages((prev) =>
                prev.map((m) => m.id === assistantId ? { ...m, content: "Error: " + parsed.content, isStreaming: false } : m)
              );
            }

            if (parsed.type === "done") {
              setMessages((prev) =>
                prev.map((m) => m.id === assistantId ? { ...m, isStreaming: false } : m)
              );
            }
          } catch {}
        }
      }

      // Finalize
      setMessages((prev) =>
        prev.map((m) => m.id === assistantId ? { ...m, content: fullContent || m.content, isStreaming: false } : m)
      );
    } catch (e: any) {
      if (e.name !== "AbortError") {
        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, content: "Error: " + e.message, isStreaming: false } : m)
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, currentConvId, router]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-3 border-b border-jarvis-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-jarvis-accent/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-jarvis-accent" />
          </div>
          <span className="text-jarvis-text-primary font-medium">Jarvis.md</span>
        </div>
        <ModelSelector selected={model} onSelect={setModel} />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-jarvis-accent/10 flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-jarvis-accent" />
            </div>
            <h2 className="text-2xl font-bold text-jarvis-text-primary mb-2">How can I help?</h2>
            <p className="text-jarvis-text-secondary max-w-md">
              Ask me anything. I can help with coding, analysis, writing, math, and more.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} role={msg.role} content={msg.content} model={msg.model} isStreaming={msg.isStreaming} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatInput onSend={sendMessage} isLoading={isLoading} />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-jarvis-accent/30 border-t-jarvis-accent rounded-full animate-spin" />
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
