"use client";
import { useState } from "react";
import { Code, Key, Copy, Check, Shield, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ApiAccessPage() {
  const [copied, setCopied] = useState(false);

  const exampleCode = `curl -X POST https://jarvis.md/api/v1/chat \\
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
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
          <Code className="w-5 h-5 text-jarvis-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-jarvis-text-primary">API Access</h1>
          <p className="text-body-sm text-jarvis-text-muted">REST API for programmatic agent access</p>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-jarvis-accent/10 bg-gradient-to-r from-jarvis-accent/[0.03] to-transparent p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-jarvis-accent/10 flex items-center justify-center">
            <Zap className="w-6 h-6 text-jarvis-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-jarvis-text-primary">API Access — Coming with Team Plan</h2>
            <p className="text-xs text-jarvis-text-muted mt-0.5">Programmatic access to your agents for automation and integrations</p>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="space-y-4">
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Key className="w-4 h-4" /> API Keys</h3>
          <p className="text-xs text-jarvis-text-muted">Team plan subscribers will be able to generate API keys for programmatic agent access.</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-jarvis-text-primary">Example Request</h3>
            <button onClick={copyCode} className="flex items-center gap-1 text-xs text-jarvis-text-muted hover:text-jarvis-text-primary">
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <pre className="text-[11px] font-mono text-jarvis-text-muted/80 leading-relaxed whitespace-pre-wrap">{exampleCode}</pre>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Shield className="w-4 h-4" /> Features</h3>
          <ul className="space-y-2 text-xs text-jarvis-text-muted">
            <li>• Send messages and receive streaming responses</li>
            <li>• Create and manage conversation sessions</li>
            <li>• Retrieve conversation history</li>
            <li>• Webhook callbacks for async processing</li>
            <li>• Rate limiting: 100 req/min per key</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
