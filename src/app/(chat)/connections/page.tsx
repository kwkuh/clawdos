"use client";
import { useState, useEffect } from "react";
import { Send, ExternalLink, CheckCircle, Wifi, Bot, Smartphone, Copy, Check, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function ConnectionsPage() {
  const [tgStatus, setTgStatus] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/telegram/status").then(r => r.json()).then(setTgStatus).catch(() => {});
  }, []);

  const botUsername = "JarvisMDbetabot";
  const botLink = `https://t.me/${botUsername}`;

  const copyLink = () => {
    navigator.clipboard.writeText(botLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#060808] text-white p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1">Channels</h1>
        <p className="text-white/40 text-sm">Connect your agent to external platforms</p>
      </div>

      {/* Telegram Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 mb-4"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#229ED9]/15 flex items-center justify-center">
              <Send className="w-6 h-6 text-[#229ED9]" />
            </div>
            <div>
              <div className="font-semibold">Telegram</div>
              <div className="text-sm text-white/40">Chat with your agent via Telegram</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400 font-medium">Live</span>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white/[0.02] rounded-xl p-4 mb-5">
          <div className="text-xs text-white/40 uppercase tracking-wider mb-3">How it works</div>
          <div className="space-y-3">
            {[
              { step: "1", text: "Open Telegram on your phone or desktop", icon: Smartphone },
              { step: "2", text: "Find the Jarvis bot using the link below", icon: Bot },
              { step: "3", text: "Send /start and begin chatting instantly", icon: MessageCircle },
            ].map(({ step, text, icon: Icon }) => (
              <div key={step} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#E23D28]/20 text-[#E23D28] text-xs font-bold flex items-center justify-center flex-shrink-0">{step}</div>
                <Icon className="w-4 h-4 text-white/30 flex-shrink-0" />
                <span className="text-sm text-white/60">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bot link */}
        <div className="flex gap-2 mb-4">
          <a
            href={botLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1a8fc9] text-white font-medium py-3 rounded-xl transition-colors text-sm"
          >
            <Send className="w-4 h-4" />
            Open @{botUsername}
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
          <button
            onClick={copyLink}
            className="px-4 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] rounded-xl transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/60" />}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/30">
          <Wifi className="w-3.5 h-3.5" />
          <span>Your agent is always online — no setup, no linking, no codes needed</span>
        </div>
      </motion.div>

      {/* Web Chat — always active */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 mb-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#E23D28]/15 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-[#E23D28]" />
            </div>
            <div>
              <div className="font-semibold">Web Chat</div>
              <div className="text-sm text-white/40">Chat directly in your browser</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
            <CheckCircle className="w-3 h-3 text-green-400" />
            <span className="text-xs text-green-400 font-medium">Active</span>
          </div>
        </div>
      </motion.div>

      {/* Coming soon channels */}
      {[
        { name: "WhatsApp", desc: "Connect via WhatsApp Business API", color: "#25D366" },
        { name: "Discord", desc: "Add your agent to Discord servers", color: "#5865F2" },
        { name: "Slack", desc: "Integrate with your workspace", color: "#4A154B" },
      ].map((ch, i) => (
        <motion.div
          key={ch.name}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.05 }}
          className="bg-white/[0.01] border border-white/[0.04] rounded-2xl p-5 mb-3 opacity-50"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white/20" />
              </div>
              <div>
                <div className="font-medium text-white/50">{ch.name}</div>
                <div className="text-xs text-white/25">{ch.desc}</div>
              </div>
            </div>
            <span className="text-xs bg-white/[0.04] text-white/30 px-2.5 py-1 rounded-full">Coming Soon</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
