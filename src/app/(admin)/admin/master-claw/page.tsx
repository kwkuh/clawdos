"use client";
import { useState, useEffect } from "react";
import { Bot, Activity, RefreshCw, Send, Terminal, AlertCircle, CheckCircle, Clock } from "lucide-react";

export default function MasterClawPage() {
  const [status, setStatus] = useState<any>(null);
  const [messages, setMessages] = useState<Array<{role: string; content: string; time: string}>>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const checkStatus = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/master-claw");
      const d = await r.json();
      setStatus(d);
    } catch (_e) {}
    setLoading(false);
  };

  useEffect(() => { 
    checkStatus(); 
    const i = setInterval(checkStatus, 15000); 
    return () => clearInterval(i); 
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput("");
    setSending(true);
    const userMsg = { role: "user", content: msg, time: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);

    try {
      const r = await fetch("/api/admin/master-claw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg })
      });
      const data = await r.json();
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.reply || data.error || "No response", 
        time: new Date().toLocaleTimeString() 
      }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: "error", content: e.message, time: new Date().toLocaleTimeString() }]);
    }
    setSending(false);
  };

  return (
    <div className="admin-light p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <Bot className="w-5 h-5 text-[#E23D28]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[#1A1A1A]">Master Claw</h1>
            <p className="text-sm text-[#6B7280]">Platform admin agent  -  shared OpenClaw gateway, dedicated SOUL.md</p>
          </div>
        </div>
        <button onClick={checkStatus} className="admin-btn flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Status Card */}
      <div className="admin-card p-5 rounded-2xl mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-[#6B7280]" />
          <span className="text-sm font-medium text-[#1A1A1A]">Agent Status</span>
          <span className="ml-auto text-xs text-[#6B7280]">Auto-refreshes every 15s</span>
        </div>
        {status ? (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                {status.running ? 
                  <CheckCircle className="w-4 h-4 text-green-600" /> : 
                  <AlertCircle className="w-4 h-4 text-red-500" />}
                <span className="text-xs text-[#6B7280]">Container</span>
              </div>
              <div className="font-semibold text-[#1A1A1A]">{status.running ? "Running" : "Stopped"}</div>
              <div className="text-xs text-[#6B7280] mt-1">{status.containerStatus || " - "}</div>
            </div>
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">Memory</span>
              </div>
              <div className="font-semibold text-[#1A1A1A]">{status.memory || " - "}</div>
              <div className="text-xs text-[#6B7280] mt-1">768MB limit</div>
            </div>
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Terminal className="w-4 h-4 text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">Model</span>
              </div>
              <div className="font-semibold text-[#1A1A1A] text-sm">Kimi K2.5</div>
              <div className="text-xs text-[#6B7280] mt-1">via haimaker</div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-[#6B7280]">Loading status...</div>
        )}
      </div>

      {/* SOUL.md Info */}
      <div className="admin-card p-5 rounded-2xl mb-6">
        <div className="text-sm font-medium text-[#1A1A1A] mb-3">Identity & Capabilities</div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            ["Platform Monitoring", "Container health, user growth, credit usage"],
            ["Development", "Implement features, fix bugs, auto-deploy via GitHub"],
            ["User Support", "Troubleshoot issues, manage accounts"],
            ["Business Intelligence", "MRR tracking, conversion, growth projections"],
            ["Operations", "Backups, deployments, SSL renewal, maintenance"],
            ["Full Stack Context", "Next.js, Prisma, OpenClaw Protocol v3, Docker"],
          ].map(([title, desc]) => (
            <div key={title} className="bg-[#F7F7F8] rounded-xl p-3">
              <div className="font-medium text-[#1A1A1A] text-xs mb-1">{title}</div>
              <div className="text-[#6B7280] text-xs">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat interface */}
      <div className="admin-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-[#E5E7EB]">
          <div className="text-sm font-medium text-[#1A1A1A]">Chat with Master Claw</div>
          <div className="text-xs text-[#6B7280] mt-0.5">Ask anything about the platform  -  status, incidents, code, metrics</div>
        </div>
        <div className="h-72 overflow-y-auto p-4 space-y-3 bg-[#F7F7F8]">
          {messages.length === 0 ? (
            <div className="text-center text-[#9CA3AF] text-sm mt-16">
              <Bot className="w-8 h-8 mx-auto mb-2 opacity-40" />
              Send a message to start chatting with Master Claw
            </div>
          ) : messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-lg rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user" ? "bg-[#E23D28] text-white" : 
                m.role === "error" ? "bg-red-50 text-red-700 border border-red-200" :
                "bg-white text-[#1A1A1A] border border-[#E5E7EB]"
              }`}>
                <div className="whitespace-pre-wrap">{m.content}</div>
                <div className={`text-xs mt-1 ${m.role === "user" ? "text-white/60" : "text-[#9CA3AF]"}`}>{m.time}</div>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex gap-3">
              <div className="bg-white rounded-2xl px-4 py-3 border border-[#E5E7EB]">
                <div className="flex gap-1">
                  {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 bg-[#9CA3AF] rounded-full animate-bounce" style={{animationDelay: `${i*0.15}s`}} />)}
                </div>
              </div>
            </div>
          )}
        </div>
        <form onSubmit={sendMessage} className="p-4 flex gap-3 bg-white border-t border-[#E5E7EB]">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={status?.running ? "Ask Master Claw anything about clawdos.com..." : "Master Claw is offline  -  start the container first"}
            disabled={sending || !status?.running}
            className="flex-1 admin-input px-4 py-2 text-sm rounded-xl"
          />
          <button type="submit" disabled={sending || !input.trim() || !status?.running} className="admin-btn-primary flex items-center gap-2 px-4 py-2 rounded-xl disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}