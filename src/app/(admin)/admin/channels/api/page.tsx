"use client";
import { useState } from "react";
import { Code, Key, Copy, Check, Shield, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ApiAccessPage() {
  const [copied, setCopied] = useState(false);

  const exampleCode = `curl -X POST https://clawdos.com/api/v1/chat \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"message": "Hello", "session_id": "abc123"}'`;

  const copyCode = () => {
    navigator.clipboard.writeText(exampleCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clawdos-accent/20 to-clawdos-accent/5 flex items-center justify-center">
          <Code className="w-5 h-5 text-clawdos-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1A1A1A]">API Access</h1>
          <p className="text-body-sm text-[#9B9B9B]">REST API for programmatic agent access</p>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-clawdos-accent/10 bg-gradient-to-r from-clawdos-accent/[0.03] to-transparent p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E23D28]/[0.06] flex items-center justify-center">
            <Zap className="w-6 h-6 text-clawdos-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#1A1A1A]">API Access  -  Coming with Team Plan</h2>
            <p className="text-xs text-[#9B9B9B] mt-0.5">Programmatic access to your agents for automation and integrations</p>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="space-y-4">
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2"><Key className="w-4 h-4" /> API Keys</h3>
          <p className="text-xs text-[#9B9B9B]">Team plan subscribers will be able to generate API keys for programmatic agent access.</p>
        </div>

        <div className="bg-[#F7F7F8] border border-black/[0.08] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#1A1A1A]">Example Request</h3>
            <button onClick={copyCode} className="flex items-center gap-1 text-xs text-[#9B9B9B] hover:text-[#1A1A1A]">
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <pre className="text-[11px] font-mono text-[#9B9B9B]/80 leading-relaxed whitespace-pre-wrap">{exampleCode}</pre>
        </div>

        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2"><Shield className="w-4 h-4" /> Features</h3>
          <ul className="space-y-2 text-xs text-[#9B9B9B]">
            <li>* Send messages and receive streaming responses</li>
            <li>* Create and manage conversation sessions</li>
            <li>* Retrieve conversation history</li>
            <li>* Webhook callbacks for async processing</li>
            <li>* Rate limiting: 100 req/min per key</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
