"use client";
import { useState, useEffect } from "react";
import { Palette, Save, Loader2, CheckCircle, Eye, RefreshCw } from "lucide-react";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium block" style={{ color: "var(--admin-text-muted)" }}>{label}</label>
      {children}
      {hint && <p className="text-xs" style={{ color: "var(--admin-text-muted)", opacity: 0.7 }}>{hint}</p>}
    </div>
  );
}

export default function AppearancePage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [preview, setPreview] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const set = (section: string, key: string, value: any) => {
    setSettings((s: any) => ({ ...s, [section]: { ...s?.[section], [key]: value } }));
  };

  const save = async () => {
    setSaving(true);
    const r = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branding: settings.branding, content: settings.content, platform: settings.platform }),
    });
    showToast(r.ok ? "Saved!" : "Failed");
    setSaving(false);
  };

  if (loading) return <div className="flex items-center justify-center p-16"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>;

  const b = settings?.branding || {};
  const c = settings?.content || {};
  const p = settings?.platform || {};

  return (
    <div className="space-y-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}><CheckCircle className="w-4 h-4 inline mr-2" />{toast}</div>}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Appearance</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>Brand colors, logo, chat welcome message, and landing page copy.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPreview(!preview)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm" style={{ border: "1px solid var(--admin-border)", color: "var(--admin-text-secondary)" }}>
            <Eye className="w-4 h-4" />{preview ? "Hide" : "Preview"}
          </button>
          <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium" style={{ background: "var(--admin-accent)", color: "white" }}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
          </button>
        </div>
      </div>

      {/* Brand Colors */}
      <div className="admin-card p-6 space-y-5">
        <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Brand Colors & Identity</h2>
        <div className="grid grid-cols-2 gap-5">
          <Field label="Accent Color" hint="Used for buttons, highlights, and the logo mark.">
            <div className="flex gap-2 items-center">
              <input type="color" value={b.accentColor || "#E23D28"} onChange={e => set("branding", "accentColor", e.target.value)}
                className="w-10 h-10 rounded-lg border cursor-pointer p-1" style={{ borderColor: "var(--admin-border)" }} />
              <input value={b.accentColor || "#E23D28"} onChange={e => set("branding", "accentColor", e.target.value)} className="admin-input flex-1" />
            </div>
          </Field>
          <Field label="Platform Name">
            <input value={p.name || ""} onChange={e => set("platform", "name", e.target.value)} className="admin-input w-full" placeholder="Jarvis.md" />
          </Field>
          <Field label="Logo URL" hint="Shown in nav bar. Leave empty to use the Lobster icon.">
            <input value={b.logoUrl || ""} onChange={e => set("branding", "logoUrl", e.target.value)} className="admin-input w-full" placeholder="https://..." />
          </Field>
          <Field label="Favicon URL" hint="/favicon.ico if not set.">
            <input value={b.faviconUrl || ""} onChange={e => set("branding", "faviconUrl", e.target.value)} className="admin-input w-full" placeholder="https://..." />
          </Field>
        </div>
      </div>

      {/* Chat Experience */}
      <div className="admin-card p-6 space-y-5">
        <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Chat Experience</h2>
        <div className="space-y-4">
          <Field label="Welcome Message" hint="First message users see when they open a new chat.">
            <input value={c.welcomeMessage || b.welcomeMessage || ""} onChange={e => set("content", "welcomeMessage", e.target.value)}
              className="admin-input w-full" placeholder="Hey, I'm Jarvis. How can I help?" />
          </Field>
          <Field label="Agent Persona Default" hint="Default personality for new agents.">
            <textarea value={c.agentPersonaDefault || ""} onChange={e => set("content", "agentPersonaDefault", e.target.value)}
              rows={3} className="admin-input w-full resize-none" placeholder="A helpful, precise, and resourceful AI agent..." />
          </Field>
        </div>
      </div>

      {/* Landing Page */}
      <div className="admin-card p-6 space-y-5">
        <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Landing Page Copy</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Hero Title">
            <input value={c.heroTitle || ""} onChange={e => set("content", "heroTitle", e.target.value)} className="admin-input w-full" placeholder="Your AI Agent, Always On" />
          </Field>
          <Field label="CTA Button">
            <input value={c.ctaText || ""} onChange={e => set("content", "ctaText", e.target.value)} className="admin-input w-full" placeholder="Get Started" />
          </Field>
          <Field label="Hero Subtitle" hint="Shown below the hero title.">
            <textarea value={c.heroSubtitle || ""} onChange={e => set("content", "heroSubtitle", e.target.value)} rows={2} className="admin-input w-full resize-none" />
          </Field>
          <Field label="Login Page Note" hint="Small note below the login form (e.g. 'Invite only').">
            <textarea value={c.loginPageNote || ""} onChange={e => set("content", "loginPageNote", e.target.value)} rows={2} className="admin-input w-full resize-none" />
          </Field>
        </div>
      </div>

      {/* Live preview */}
      {preview && (
        <div className="admin-card overflow-hidden">
          <div className="px-4 py-3 text-xs font-medium" style={{ background: "var(--admin-bg)", borderBottom: "1px solid var(--admin-border)", color: "var(--admin-text-muted)" }}>
            Landing page preview (approximate)
          </div>
          <div className="p-10 text-center" style={{ background: "#0A0A0F", minHeight: 300 }}>
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full text-xs" style={{ background: (b.accentColor || "#E23D28") + "20", color: b.accentColor || "#E23D28" }}>
              {p.tagline || "AI Agents Without Infrastructure"}
            </div>
            <h2 className="text-4xl font-bold mb-4" style={{ color: "white", fontFamily: "serif" }}>{c.heroTitle || "Your AI Agent, Always On"}</h2>
            <p className="text-lg mb-8 max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.6)" }}>{c.heroSubtitle || "Deploy your personal AI agent in seconds."}</p>
            <button className="px-6 py-3 rounded-xl text-sm font-semibold" style={{ background: b.accentColor || "#E23D28", color: "white" }}>
              {c.ctaText || "Get Started"} {'->'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
