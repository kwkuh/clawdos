"use client";

import { useState, useCallback, useRef } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  isStreaming?: boolean;
}

interface UseChatOptions {
  sessionId: string;
  model?: string;
}

export function useChat({ sessionId, model }: UseChatOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMsg: Message = { id: `user_${Date.now()}`, role: "user", content };
      const assistantId = `asst_${Date.now()}`;
      const assistantMsg: Message = { id: assistantId, role: "assistant", content: "", model, isStreaming: true };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content, sessionId, model }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!res.body) throw new Error("No response body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              switch (payload.type) {
                case "chunk":
                  accumulated += payload.content;
                  setMessages((prev) =>
                    prev.map((m) => m.id === assistantId ? { ...m, content: accumulated, isStreaming: true } : m)
                  );
                  break;
                case "done":
                  setMessages((prev) =>
                    prev.map((m) => m.id === assistantId ? { ...m, isStreaming: false } : m)
                  );
                  break;
                case "error":
                  setMessages((prev) =>
                    prev.map((m) => m.id === assistantId ? { ...m, content: `Error: ${payload.content}`, isStreaming: false } : m)
                  );
                  break;
              }
            } catch (_e) {}
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) => m.id === assistantId ? { ...m, content: `Connection error: ${err.message}`, isStreaming: false } : m)
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, model, isLoading]
  );

  const resetChat = useCallback(() => setMessages([]), []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setMessages((prev) => prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)));
  }, []);

  return { messages, isLoading, sendMessage, resetChat, stopGeneration };
}
