"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Copy, Check, User, Sparkles } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

// Custom dark theme matching our design
const codeTheme: { [key: string]: React.CSSProperties } = {
  'code[class*="language-"]': { color: "#e2e8f0", background: "transparent", fontFamily: '"JetBrains Mono", monospace', fontSize: "0.875rem", lineHeight: "1.7" },
  'pre[class*="language-"]': { color: "#e2e8f0", background: "transparent", fontFamily: '"JetBrains Mono", monospace', fontSize: "0.875rem", lineHeight: "1.7", padding: "1rem", margin: "0", overflow: "auto" },
  comment: { color: "#64748b" },
  string: { color: "#34d399" },
  keyword: { color: "#a78bfa" },
  number: { color: "#f59e0b" },
  function: { color: "#60a5fa" },
  operator: { color: "#94a3b8" },
  punctuation: { color: "#94a3b8" },
  "class-name": { color: "#f472b6" },
  boolean: { color: "#f59e0b" },
  property: { color: "#67e8f9" },
  tag: { color: "#f472b6" },
  "attr-name": { color: "#a78bfa" },
  "attr-value": { color: "#34d399" },
};

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  model?: string;
  isStreaming?: boolean;
}

function TypingIndicator() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1">
      <span
        className="w-2 h-2 bg-jarvis-accent rounded-full animate-typing-dot"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="w-2 h-2 bg-jarvis-accent rounded-full animate-typing-dot"
        style={{ animationDelay: "180ms" }}
      />
      <span
        className="w-2 h-2 bg-jarvis-accent rounded-full animate-typing-dot"
        style={{ animationDelay: "360ms" }}
      />
    </span>
  );
}

export function ChatMessage({ role, content, model, isStreaming }: ChatMessageProps) {
  const isUser = role === "user";
  const isWaiting = isStreaming && !content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("group flex gap-4 px-4 py-6 max-w-4xl mx-auto", isUser && "flex-row-reverse")}
    >
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center",
        isUser
          ? "bg-white/[0.08] border border-white/[0.1]"
          : "bg-jarvis-accent/15 border border-jarvis-accent/20"
      )}>
        {isUser ? (
          <User className="w-4 h-4 text-jarvis-text-secondary" />
        ) : (
          <Sparkles className="w-4 h-4 text-jarvis-accent" />
        )}
      </div>

      {/* Content */}
      <div className={cn("flex-1 min-w-0", isUser && "text-right")}>
        {!isUser && model && (
          <span className="text-[11px] font-medium text-jarvis-text-muted uppercase tracking-wider mb-2 block">
            {model}
          </span>
        )}
        <div className={cn(
          "inline-block text-left max-w-full",
          isUser
            ? "glass rounded-2xl rounded-tr-md px-4 py-3 text-sm"
            : "prose-jarvis text-[15px]"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : isWaiting ? (
            <TypingIndicator />
          ) : (
            <>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeStr = String(children).replace(/
$/, "");

                    if (match) {
                      return (
                        <CodeBlock language={match[1]} code={codeStr} />
                      );
                    }
                    return (
                      <code className="bg-white/[0.08] px-1.5 py-0.5 rounded-md text-sm font-mono text-emerald-300" {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
              {isStreaming && (
                <span className="inline-flex gap-1 ml-1 align-middle">
                  <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-typing-dot" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-typing-dot" style={{ animationDelay: "180ms" }} />
                  <span className="w-1.5 h-1.5 bg-jarvis-accent rounded-full animate-typing-dot" style={{ animationDelay: "360ms" }} />
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-white/[0.06] bg-[#0d1117]">
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.03] border-b border-white/[0.06]">
        <span className="text-xs font-mono text-jarvis-text-muted">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-jarvis-text-muted hover:text-jarvis-text-primary transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={codeTheme}
        customStyle={{ background: "transparent", padding: "1rem", margin: 0, fontSize: "0.8125rem" }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
