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

  const updatePlan = (index: number, field: string, value: any) => {
    setSettings((s: any) => {
      const plans = [...(s?.plans || [])];
      plans[index] = { ...plans[index], [field]: value };
      return { ...s, plans };
    });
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

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>;

  const features = settings?.features || {};
  const plans = settings?.plans || [];

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-[13px] font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)" }}>Settings</h1><p className="text-sm mt-1" style={{ color: "var(--admin-text-muted)" }}>Platform configuration</p></div>
        <button onClick={save} disabled={saving} className="admin-btn admin-btn-secondary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save All
        </button>
      </div>

      <div className="space-y-6 max-w-3xl">

        {/* Telegram */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#2AABEE]/10 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-[#2AABEE]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--admin-text)" }}>Telegram Bot</h2>
              <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Let users chat with their agent via Telegram</p>
            </div>
            {tgStatus?.configured && (
              <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">Active</span>
            )}
          </div>

          {tgStatus?.configured ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl" style={{ background: "var(--admin-bg-secondary)" }}>
                  <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Bot</p>
                  <p className="text-sm font-medium mt-1" style={{ color: "var(--admin-text)" }}>@{tgStatus.botInfo?.username || "\u2014"}</p>
                </div>
                <div className="p-3 rounded-xl" style={{ background: "var(--admin-bg-secondary)" }}>
                  <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Token</p>
                  <p className="text-sm font-mono mt-1" style={{ color: "var(--admin-text)" }}>{tgStatus.tokenMasked}</p>
                </div>
                <div className="p-3 rounded-xl" style={{ background: "var(--admin-bg-secondary)" }}>
                  <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Linked Users</p>
                  <p className="text-sm font-bold mt-1" style={{ color: "var(--admin-text)" }}>{tgStatus.linkedUsers || 0}</p>
                </div>
              </div>
              {tgStatus.webhookUrl && (
                <div className="p-3 rounded-xl" style={{ background: "var(--admin-bg-secondary)" }}>
                  <p className="text-xs mb-1" style={{ color: "var(--admin-text-muted)" }}>Webhook URL</p>
                  <p className="text-xs font-mono break-all" style={{ color: "var(--admin-text-muted)" }}>{tgStatus.webhookUrl}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={disconnectTelegram} disabled={tgDisconnecting}
                  className="flex items-center gap-2 px-3 py-2 text-red-600 border border-red-400/20 rounded-lg text-xs hover:bg-red-400/10 transition-all">
                  {tgDisconnecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />} Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-xl space-y-2" style={{ background: "var(--admin-bg-secondary)" }}>
                <p className="text-sm" style={{ color: "var(--admin-text-muted)" }}>Quick setup:</p>
                <ol className="text-xs space-y-1 list-decimal list-inside" style={{ color: "var(--admin-text-muted)" }}>
                  <li>Open <a href="https://t.me/BotFather" target="_blank" className="text-[#2AABEE] hover:underline">@BotFather</a> on Telegram</li>
                  <li>Send <code className="px-1 py-0.5 rounded" style={{ background: "var(--admin-border)" }}>/newbot</code> and follow the prompts</li>
                  <li>Copy the bot token and paste it below</li>
                </ol>
              </div>
              <div className="flex gap-2">
                <input type="password" placeholder="Paste bot token here..." value={tgToken} onChange={e => setTgToken(e.target.value)}
                  className="admin-input flex-1 font-mono" />
                <button onClick={configureTelegram} disabled={tgConfiguring || !tgToken.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2AABEE] text-white rounded-lg text-sm font-medium hover:bg-[#2AABEE]/90 transition-all disabled:opacity-50">
                  {tgConfiguring ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />} Connect
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Platform */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold" style={{ color: "var(--admin-text)" }}>Platform</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs block mb-1" style={{ color: "var(--admin-text-muted)" }}>Site Name</label><input type="text" value={settings?.platform?.name || "Jarvis.md"} onChange={e => setSettings((s: any) => ({ ...s, platform: { ...s?.platform, name: e.target.value } }))} className="admin-input" /></div>
            <div><label className="text-xs block mb-1" style={{ color: "var(--admin-text-muted)" }}>Support Email</label><input type="email" value={settings?.platform?.adminEmail || ""} onChange={e => setSettings((s: any) => ({ ...s, platform: { ...s?.platform, adminEmail: e.target.value } }))} className="admin-input" /></div>
          </div>
        </div>

        {/* Feature Flags */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold" style={{ color: "var(--admin-text)" }}>Feature Flags</h2>
          {[
            { key: "registration", label: "Open Registration", desc: "Allow new user sign-ups" },
            { key: "byok", label: "BYOK Mode", desc: "Allow users to use their own API keys" },
            { key: "billing", label: "Billing", desc: "Enable Polar.sh billing" },
            { key: "rateLimit", label: "Rate Limiting", desc: "Enforce rate limits per user" },
            { key: "maintenance", label: "Maintenance Mode", desc: "Show maintenance page" },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between py-2">
              <div><p className="text-sm" style={{ color: "var(--admin-text)" }}>{f.label}</p><p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>{f.desc}</p></div>
              <button onClick={() => toggleFeature(f.key)} style={{ color: features[f.key] ? "var(--admin-accent)" : "var(--admin-text-muted)" }}>
                {features[f.key] ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
              </button>
            </div>
          ))}
        </div>

        {/* Plans (Credit System) */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: "var(--admin-text)" }}><DollarSign className="w-5 h-5" /> Plans (Credit System)</h2>
          <div className="grid grid-cols-2 gap-4">
            {plans.map((plan: any, idx: number) => (
              <div key={plan.key || idx} className="p-4 rounded-xl space-y-3" style={{ background: "var(--admin-bg-secondary)" }}>
                <h3 className="text-sm font-bold uppercase" style={{ color: "var(--admin-text)" }}>{plan.name}</h3>
                <div><label className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Price ($/mo)</label>
                  <input type="number" value={plan.price || 0} onChange={e => updatePlan(idx, "price", +e.target.value)}
                    className="admin-input mt-1" /></div>
                <div><label className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Credits</label>
                  <input type="number" step="0.01" value={plan.credits || 0} onChange={e => updatePlan(idx, "credits", +e.target.value)}
                    className="admin-input mt-1" /></div>
                <div><label className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Label</label>
                  <input type="text" value={plan.label || ""} onChange={e => updatePlan(idx, "label", e.target.value)}
                    className="admin-input mt-1" /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="admin-card p-6 rounded-2xl space-y-4 border border-red-200">
          <h2 className="text-lg font-semibold text-red-600">Danger Zone</h2>
          <button onClick={async () => {
            const res = await fetch("/api/admin/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "restart", target: "jarvis-openclaw" }) });
            showToast(res.ok ? "OpenClaw restarting..." : "Failed");
          }} className="px-4 py-2 text-sm border border-red-400/20 text-red-600 rounded-xl hover:bg-red-400/10 transition-all">
            Restart OpenClaw
          </button>
        </div>
      </div>
    </div>
  );
}
