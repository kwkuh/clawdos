"use client";
import { useState, useEffect } from "react";
import { Palette, Save, Loader2, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AppearancePage() {
  const [branding, setBranding] = useState<any>({});
  const [landing, setLanding] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/appearance").then(r => r.json()).then(d => {
      setBranding(d.branding || {});
      setLanding(d.landing || {});
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/admin/appearance", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ branding, landing }) });
    setSaving(false);
  };

  const Field = ({ label, value, onChange, type = "text" }: any) => (
    <div>
      <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">{label}</label>
      <input type={type} value={value || ""} onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary focus:outline-none focus:border-jarvis-accent/30" />
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500/20 to-pink-500/5 flex items-center justify-center">
            <Palette className="w-5 h-5 text-pink-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">Branding & Theme</h1>
            <p className="text-body-sm text-jarvis-text-muted">Customize platform look and identity</p>
          </div>
        </div>
        <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jarvis-accent text-white text-xs font-medium hover:bg-jarvis-accent/90 disabled:opacity-50">
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
        </button>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <>
          {/* Branding */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-jarvis-text-primary">Brand Identity</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Platform Name" value={branding.platformName} onChange={(v: string) => setBranding({ ...branding, platformName: v })} />
              <Field label="Tagline" value={branding.tagline} onChange={(v: string) => setBranding({ ...branding, tagline: v })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={branding.accentColor || "#E23D28"} onChange={e => setBranding({ ...branding, accentColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-white/[0.06] cursor-pointer" />
                  <input value={branding.accentColor || ""} onChange={e => setBranding({ ...branding, accentColor: e.target.value })}
                    className="flex-1 px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
                </div>
              </div>
              <div>
                <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">Background Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={branding.bgColor || "#050505"} onChange={e => setBranding({ ...branding, bgColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-white/[0.06] cursor-pointer" />
                  <input value={branding.bgColor || ""} onChange={e => setBranding({ ...branding, bgColor: e.target.value })}
                    className="flex-1 px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="rounded-xl p-4 border" style={{ background: branding.bgColor || "#050505", borderColor: (branding.accentColor || "#E23D28") + "20" }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg" style={{ background: branding.accentColor || "#E23D28" }} />
                <span className="text-sm font-bold text-white">{branding.platformName || "Jarvis.md"}</span>
              </div>
              <p className="text-xs text-white/50">{branding.tagline || "AI Agents For the Masses"}</p>
            </div>
          </div>

          {/* Landing Page */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-jarvis-text-primary">Landing Page</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Hero Title" value={landing.heroTitle} onChange={(v: string) => setLanding({ ...landing, heroTitle: v })} />
              <Field label="Hero Subtitle" value={landing.heroSubtitle} onChange={(v: string) => setLanding({ ...landing, heroSubtitle: v })} />
            </div>
            <Field label="CTA Button Text" value={landing.ctaText} onChange={(v: string) => setLanding({ ...landing, ctaText: v })} />
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs text-jarvis-text-secondary cursor-pointer">
                <input type="checkbox" checked={landing.showPricing ?? true} onChange={e => setLanding({ ...landing, showPricing: e.target.checked })} /> Show Pricing Section
              </label>
              <label className="flex items-center gap-2 text-xs text-jarvis-text-secondary cursor-pointer">
                <input type="checkbox" checked={landing.showComparison ?? true} onChange={e => setLanding({ ...landing, showComparison: e.target.checked })} /> Show Comparison Table
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
