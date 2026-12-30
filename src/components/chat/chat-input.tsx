"use client";

import { cn } from "@/lib/utils";
import { ArrowUp, Paperclip, Mic } from "lucide-react";
import { useRef, useState, useEffect, KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, isLoading, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [value]);

  const handleSend = () => {
    if (!value.trim() || isLoading || disabled) return;
    onSend(value.trim());
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-6">
      <div className={cn(
        "relative glass-strong transition-all duration-300",
        "focus-within:border-clawdos-accent/30 focus-within:shadow-lg focus-within:shadow-emerald-500/5",
        "rounded-2xl"
      )}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message ClawdOS..."
          disabled={disabled}
          rows={1}
          className={cn(
            "w-full bg-transparent resize-none border-none outline-none",
            "px-5 pt-4 pb-14 text-[15px] text-clawdos-text-primary",
            "placeholder:text-clawdos-text-muted",
            "disabled:opacity-50"
          )}
        />

        {/* Bottom toolbar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button className="p-2 rounded-lg text-clawdos-text-muted hover:text-clawdos-text-secondary hover:bg-white/[0.06] transition-all">
              <Paperclip className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg text-clawdos-text-muted hover:text-clawdos-text-secondary hover:bg-white/[0.06] transition-all">
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleSend}
            disabled={!value.trim() || isLoading || disabled}
            className={cn(
              "p-2 rounded-xl transition-all duration-200",
              value.trim() && !isLoading
                ? "bg-clawdos-accent text-black hover:bg-clawdos-accent-hover shadow-lg shadow-emerald-500/20"
                : "bg-white/[0.06] text-clawdos-text-muted cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <ArrowUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <p className="text-center text-[11px] text-clawdos-text-muted mt-3">
        ClawdOS can make mistakes. Verify important information.
      </p>
    </div>
  );
}
