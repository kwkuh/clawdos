"use client";
import { useState, useEffect } from "react";
import { Send, Bot, Users, ExternalLink, RefreshCw, CheckCircle, AlertCircle, Eye, EyeOff, Save } from "lucide-react";

export default function TelegramAdminPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try { const r = await fetch("/api/admin/telegram"); setData(await r.json()); } catch (_e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!tokenInput.trim()) return;
    setSaving(true); setMsg("");
    try {
      const r = await fetch("/api/admin/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", botToken: tokenInput.trim() })
      });
      const d = await r.json();
      setMsg(d.message || d.error || "Done");
      if (d.ok) { setTokenInput(""); setTimeout(load, 5000); }
    } catch (_e) { setMsg("Request failed"); }
    setSaving(false);
  };

  const test = async () => {
    const r = await fetch("/api/admin/telegram", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test" })
    });
    const d = await r.json();
    setMsg(d.ok ? ` Bot OK: @${d.botInfo?.username}` : ` ${d.error}`);
  };

  return (
    <div className="admin-light p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#229ED9]/10 flex items-center justify-center">
            <Send className="w-5 h-5 text-[#229ED9]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[#1A1A1A]">Telegram Bot</h1>
            <p className="text-sm text-[#6B7280]">Native OpenClaw long-polling  -  no webhook required</p>
          </div>
        </div>
        <button onClick={load} className="admin-btn flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Mode explanation */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-start gap-3">
          <Bot className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <div className="font-medium text-blue-800 mb-1">OpenClaw Native Mode</div>
            <div className="text-sm text-blue-600">The Telegram bot runs directly inside OpenClaw via long polling. No webhook URL needed, no port forwarding. OpenClaw handles all bot interactions automatically  -  users just message the bot and get instant AI responses.</div>
          </div>
        </div>
      </div>

      {/* Status */}
      {data && (
        <div className="admin-card p-5 rounded-2xl mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                {data.configured ?
                  <CheckCircle className="w-4 h-4 text-green-600" /> :
                  <AlertCircle className="w-4 h-4 text-red-500" />}
                <span className="text-xs text-[#6B7280]">Status</span>
              </div>
              <div className="font-semibold text-[#1A1A1A]">{data.configured ? "Active" : "Not configured"}</div>
              <div className="text-xs text-[#6B7280] mt-1">OpenClaw native</div>
            </div>
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Bot className="w-4 h-4 text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">Bot</span>
              </div>
              <div className="font-semibold text-[#1A1A1A] text-sm">{data.botUsername ? `@${data.botUsername}` : " - "}</div>
              {data.botLink && (
                <a href={data.botLink} target="_blank" className="text-xs text-blue-600 flex items-center gap-1 mt-1 hover:underline">
                  Open bot <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <div className="bg-[#F7F7F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">Linked Users</span>
              </div>
              <div className="font-semibold text-[#1A1A1A]">{data.linkedUsers || 0}</div>
              <div className="text-xs text-[#6B7280] mt-1">via Telegram ID</div>
            </div>
          </div>

          {data.configured && (
            <div className="mt-4 pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
              <div className="text-sm text-[#6B7280]">
                Token: <code className="bg-[#F7F7F8] px-2 py-0.5 rounded text-xs">{data.botToken}</code>
                &nbsp;*&nbsp; DM Policy: <span className="font-medium">{data.dmPolicy}</span>
                &nbsp;*&nbsp; Stream: <span className="font-medium">{data.streamMode}</span>
              </div>
              <button onClick={test} className="admin-btn text-xs px-3 py-1.5">Test Bot</button>
            </div>
          )}
          {msg && <div className={`mt-3 text-sm px-3 py-2 rounded-lg ${msg.startsWith("") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg}</div>}
        </div>
      )}

      {/* Bot token input */}
      <div className="admin-card p-5 rounded-2xl">
        <div className="text-sm font-medium text-[#1A1A1A] mb-4">
          {data?.configured ? "Update Bot Token" : "Configure Bot Token"}
        </div>
        <div className="text-xs text-[#6B7280] mb-4">
          1. Open Telegram {'→'} search <strong>@BotFather</strong><br />
          2. Send <code>/newbot</code> {'→'} follow prompts to create a bot<br />
          3. Copy the bot token and paste below<br />
          4. Click Save  -  OpenClaw restarts automatically
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type={showToken ? "text" : "password"}
              value={tokenInput}
              onChange={e => setTokenInput(e.target.value)}
              placeholder="1234567890:AAFxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="admin-input w-full px-4 py-2.5 text-sm rounded-xl pr-10"
            />
            <button
              onClick={() => setShowToken(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1A1A1A]"
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={save}
            disabled={saving || !tokenInput.trim()}
            className="admin-btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
        {msg && <div className={`mt-3 text-sm px-3 py-2 rounded-lg ${msg.startsWith("") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg}</div>}
      </div>
    </div>
  );
}
