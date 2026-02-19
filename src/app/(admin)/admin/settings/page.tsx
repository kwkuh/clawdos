"use client";
import { useEffect, useState } from "react";
import { Settings, Save, Loader2, ToggleLeft, ToggleRight, DollarSign, MessageCircle, Bot, Link2, RefreshCw, Trash2, ExternalLink } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  // Telegram state
  const [tgStatus, setTgStatus] = useState<any>(null);
  const [tgToken, setTgToken] = useState("");
  const [tgConfiguring, setTgConfiguring] = useState(false);
  const [tgDisconnecting, setTgDisconnecting] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d.settings || d); setLoading(false); }).catch(() => setLoading(false));
    fetch("/api/admin/telegram").then(r => r.json()).then(d => setTgStatus(d)).catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    if (res.ok) showToast("Settings saved!"); else showToast("Failed to save");
    setSaving(false);
  };

  const toggleFeature = (key: string) => {
    setSettings((s: any) => ({ ...s, features: { ...s?.features, [key]: !s?.features?.[key] } }));
  };

  const configureTelegram = async () => {
    if (!tgToken.trim()) { showToast("Enter bot token first"); return; }
    setTgConfiguring(true);
    const res = await fetch("/api/admin/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "configure", token: tgToken.trim() }),
    });
    const data = await res.json();
    if (data.ok) {
      showToast("Telegram bot connected! @" + (data.botInfo?.username || ""));
      setTgToken("");
      // Refresh status
      const s = await fetch("/api/admin/telegram").then(r => r.json());
      setTgStatus(s);
    } else {
      showToast(data.error || "Failed");
    }
    setTgConfiguring(false);
  };

  const disconnectTelegram = async () => {
    setTgDisconnecting(true);
    await fetch("/api/admin/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disconnect" }) });
    setTgStatus({ configured: false });
    setTgDisconnecting(false);
    showToast("Telegram disconnected");
  };

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  const features = settings?.features || {};
  const pricing = settings?.pricing || { free: { tokensLimit: 0 }, pro: { price: 15, tokensLimit: 500000 }, team: { price: 39, tokensLimit: 2000000 } };

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm animate-fade-in">{toast}</div>}
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-jarvis-text-primary">Settings</h1><p className="text-jarvis-text-secondary text-sm mt-1">Platform configuration</p></div>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-xl text-sm font-medium hover:bg-white/90 transition-all">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save All
        </button>
      </div>

      <div className="space-y-6 max-w-3xl">

        {/* === TELEGRAM INTEGRATION === */}
        <div className="glass-strong p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#2AABEE]/10 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-[#2AABEE]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-jarvis-text-primary">Telegram Bot</h2>
              <p className="text-xs text-jarvis-text-muted">Let users chat with their agent via Telegram</p>
            </div>
            {tgStatus?.configured && (
              <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">Active</span>
            )}
          </div>

          {tgStatus?.configured ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-white/[0.03] rounded-xl">
                  <p className="text-xs text-jarvis-text-muted">Bot</p>
                  <p className="text-sm font-medium text-jarvis-text-primary mt-1">
                    @{tgStatus.botInfo?.username || "—"}
                  </p>
                </div>
                <div className="p-3 bg-white/[0.03] rounded-xl">
                  <p className="text-xs text-jarvis-text-muted">Token</p>
                  <p className="text-sm font-mono text-jarvis-text-primary mt-1">{tgStatus.tokenMasked}</p>
                </div>
                <div className="p-3 bg-white/[0.03] rounded-xl">
                  <p className="text-xs text-jarvis-text-muted">Linked Users</p>
                  <p className="text-sm font-bold text-jarvis-text-primary mt-1">{tgStatus.linkedUsers || 0}</p>
                </div>
              </div>
              {tgStatus.webhookUrl && (
                <div className="p-3 bg-white/[0.03] rounded-xl">
                  <p className="text-xs text-jarvis-text-muted mb-1">Webhook URL</p>
                  <p className="text-xs font-mono text-jarvis-text-secondary break-all">{tgStatus.webhookUrl}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={disconnectTelegram} disabled={tgDisconnecting}
                  className="flex items-center gap-2 px-3 py-2 text-red-400 border border-red-400/20 rounded-lg text-xs hover:bg-red-400/10 transition-all">
                  {tgDisconnecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />} Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-white/[0.03] rounded-xl space-y-2">
                <p className="text-sm text-jarvis-text-secondary">Quick setup:</p>
                <ol className="text-xs text-jarvis-text-muted space-y-1 list-decimal list-inside">
                  <li>Open <a href="https://t.me/BotFather" target="_blank" className="text-[#2AABEE] hover:underline">@BotFather</a> on Telegram</li>
                  <li>Send <code className="px-1 py-0.5 bg-white/[0.06] rounded">/newbot</code> and follow the prompts</li>
                  <li>Copy the bot token and paste it below</li>
                </ol>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="Paste bot token here..."
                  value={tgToken}
                  onChange={e => setTgToken(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none focus:border-[#2AABEE]/50 font-mono"
                />
                <button onClick={configureTelegram} disabled={tgConfiguring || !tgToken.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2AABEE] text-white rounded-lg text-sm font-medium hover:bg-[#2AABEE]/90 transition-all disabled:opacity-50">
                  {tgConfiguring ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  Connect
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Platform */}
        <div className="glass-strong p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold text-jarvis-text-primary">Platform</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs text-jarvis-text-muted block mb-1">Site Name</label><input type="text" value={settings?.siteName || "Jarvis.md"} onChange={e => setSettings((s: any) => ({ ...s, siteName: e.target.value }))} className="w-full px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
            <div><label className="text-xs text-jarvis-text-muted block mb-1">Support Email</label><input type="email" value={settings?.supportEmail || ""} onChange={e => setSettings((s: any) => ({ ...s, supportEmail: e.target.value }))} className="w-full px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
          </div>
        </div>

        {/* Feature Flags */}
        <div className="glass-strong p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold text-jarvis-text-primary">Feature Flags</h2>
          {[
            { key: "openRegistration", label: "Open Registration", desc: "Allow new user sign-ups" },
            { key: "byokMode", label: "BYOK Mode", desc: "Allow users to use their own API keys" },
            { key: "billingEnabled", label: "Billing", desc: "Enable Stripe billing" },
            { key: "rateLimiting", label: "Rate Limiting", desc: "Enforce token limits per user" },
            { key: "maintenanceMode", label: "Maintenance Mode", desc: "Show maintenance page" },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between py-2">
              <div><p className="text-sm text-jarvis-text-primary">{f.label}</p><p className="text-xs text-jarvis-text-muted">{f.desc}</p></div>
              <button onClick={() => toggleFeature(f.key)} className="text-jarvis-accent">
                {features[f.key] ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-jarvis-text-muted" />}
              </button>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="glass-strong p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold text-jarvis-text-primary flex items-center gap-2"><DollarSign className="w-5 h-5" /> Pricing Tiers</h2>
          <div className="grid grid-cols-3 gap-4">
            {(["free", "pro", "team"] as const).map(tier => (
              <div key={tier} className="p-4 bg-white/[0.03] rounded-xl space-y-3">
                <h3 className="text-sm font-bold text-jarvis-text-primary uppercase">{tier}</h3>
                {tier !== "free" && (
                  <div><label className="text-xs text-jarvis-text-muted">Price ($/mo)</label>
                    <input type="number" value={pricing[tier]?.price || 0} onChange={e => setSettings((s: any) => ({ ...s, pricing: { ...s?.pricing, [tier]: { ...s?.pricing?.[tier], price: +e.target.value } } }))}
                      className="w-full mt-1 px-2 py-1 bg-white/[0.04] border border-jarvis-border rounded text-sm text-jarvis-text-primary focus:outline-none" /></div>
                )}
                <div><label className="text-xs text-jarvis-text-muted">Token Limit</label>
                  <input type="number" value={pricing[tier]?.tokensLimit || 0} onChange={e => setSettings((s: any) => ({ ...s, pricing: { ...s?.pricing, [tier]: { ...s?.pricing?.[tier], tokensLimit: +e.target.value } } }))}
                    className="w-full mt-1 px-2 py-1 bg-white/[0.04] border border-jarvis-border rounded text-sm text-jarvis-text-primary focus:outline-none" /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-strong p-6 rounded-2xl space-y-4 border border-red-500/20">
          <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
          <button onClick={async () => {
            const res = await fetch("/api/admin/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "restart", container: "jarvis-openclaw" }) });
            showToast(res.ok ? "OpenClaw restarting..." : "Failed");
          }} className="px-4 py-2 text-sm border border-red-400/20 text-red-400 rounded-xl hover:bg-red-400/10 transition-all">
            Restart OpenClaw
          </button>
        </div>
      </div>
    </div>
  );
}
