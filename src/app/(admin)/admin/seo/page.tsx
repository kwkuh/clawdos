"use client";
import { useState, useEffect } from "react";
import { Search, Save, Loader2, Globe, Twitter, FileText, BarChart2, CheckCircle, ExternalLink } from "lucide-react";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium block" style={{ color: "var(--admin-text-muted)" }}>{label}</label>
      {children}
      {hint && <p className="text-xs" style={{ color: "var(--admin-text-muted)", opacity: 0.7 }}>{hint}</p>}
    </div>
  );
}

function Input({ value, onChange, ...props }: any) {
  return <input value={value || ""} onChange={e => onChange(e.target.value)} className="admin-input w-full" {...props} />;
}

export default function SEOPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const set = (section: string, key: string, value: any) => {
    setSettings((s: any) => ({ ...s, [section]: { ...s?.[section], [key]: value } }));
  };

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seo: settings.seo, branding: settings.branding, platform: settings.platform, content: settings.content }),
    });
    showToast(res.ok ? "SEO settings saved!" : "Failed to save");
    setSaving(false);
  };

  if (loading) return <div className="flex items-center justify-center p-16"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>;

  const seo = settings?.seo || {};
  const branding = settings?.branding || {};
  const platform = settings?.platform || {};
  const content = settings?.content || {};

  return (
    <div className="space-y-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2" style={{ background: "var(--admin-accent)", color: "#fff" }}><CheckCircle className="w-4 h-4" />{toast}</div>}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>SEO & Branding</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>Metadata, Open Graph, Twitter Cards, sitemap, robots.txt  -  all live-generated from these settings.</p>
        </div>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium" style={{ background: "var(--admin-accent)", color: "white", opacity: saving ? 0.6 : 1 }}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
        </button>
      </div>

      {/* Core SEO */}
      <div className="admin-card p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <Search className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Core SEO</h2>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <Field label="Page Title" hint="~60 chars. Appears in browser tab and Google results.">
            <Input value={seo.title} onChange={(v: string) => set("seo", "title", v)} placeholder="ClawdOS  -  Your AI Agent, Always On" maxLength={70} />
          </Field>
          <Field label="Meta Description" hint="~155 chars. Shown in Google search snippets.">
            <textarea value={seo.description || ""} onChange={e => set("seo", "description", e.target.value)} rows={3}
              className="admin-input w-full resize-none" maxLength={165} placeholder="Deploy your personal AI agent in seconds..." />
          </Field>
          <Field label="Keywords" hint="Comma-separated. Low SEO impact today but useful for metadata.">
            <Input value={seo.keywords} onChange={(v: string) => set("seo", "keywords", v)} placeholder="AI agent, personal assistant, automation" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Canonical URL" hint="Your production domain.">
              <Input value={seo.canonicalUrl} onChange={(v: string) => set("seo", "canonicalUrl", v)} placeholder="https://clawdos.com" />
            </Field>
            <Field label="Robots Directive">
              <select value={seo.robots || "index, follow"} onChange={e => set("seo", "robots", e.target.value)}
                className="admin-input w-full" style={{ background: "var(--admin-bg)", color: "var(--admin-text)" }}>
                <option value="index, follow">index, follow (default)</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow (full block)</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Google Site Verification">
              <Input value={seo.googleSiteVerification} onChange={(v: string) => set("seo", "googleSiteVerification", v)} placeholder="google-site-verification token" />
            </Field>
            <Field label="Analytics ID (GA4 / Plausible)">
              <Input value={seo.analyticsId} onChange={(v: string) => set("seo", "analyticsId", v)} placeholder="G-XXXXXXXXXX" />
            </Field>
          </div>
          <div className="flex items-center justify-between py-2 border-t" style={{ borderColor: "var(--admin-border)" }}>
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--admin-text)" }}>Enable Sitemap</p>
              <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>Auto-generates /sitemap.xml from your canonical URL</p>
            </div>
            <button onClick={() => set("seo", "sitemapEnabled", !seo.sitemapEnabled)}
              style={{ color: seo.sitemapEnabled !== false ? "var(--admin-accent)" : "var(--admin-text-muted)" }}>
              {seo.sitemapEnabled !== false ? " Enabled" : " Disabled"}
            </button>
          </div>
        </div>
      </div>

      {/* Open Graph */}
      <div className="admin-card p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <Globe className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Open Graph & Social Preview</h2>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <Field label="OG Image URL" hint="1200630px recommended. Used for link previews on Slack, WhatsApp, LinkedIn, etc.">
            <Input value={seo.ogImage || branding.ogImageUrl} onChange={(v: string) => { set("seo", "ogImage", v); set("branding", "ogImageUrl", v); }} placeholder="https://clawdos.com/og-image.png" />
          </Field>
          {(seo.ogImage || branding.ogImageUrl) && (
            <div className="rounded-xl overflow-hidden border max-w-[480px]" style={{ borderColor: "var(--admin-border)" }}>
              <img src={seo.ogImage || branding.ogImageUrl} alt="OG Preview" className="w-full object-cover" style={{ maxHeight: 240 }} />
              <div className="p-3" style={{ background: "var(--admin-bg)" }}>
                <p className="text-xs font-medium truncate" style={{ color: "var(--admin-text)" }}>{seo.title}</p>
                <p className="text-xs truncate mt-0.5" style={{ color: "var(--admin-text-muted)" }}>{seo.description}</p>
                <p className="text-xs mt-1 uppercase tracking-wide" style={{ color: "var(--admin-text-muted)", fontSize: 10 }}>{platform.domain || "clawdos.com"}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Twitter / X Card */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Twitter className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Twitter / X Cards</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Card Type">
            <select value={seo.twitterCard || "summary_large_image"} onChange={e => set("seo", "twitterCard", e.target.value)}
              className="admin-input w-full" style={{ background: "var(--admin-bg)", color: "var(--admin-text)" }}>
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </Field>
          <Field label="@TwitterSite Handle" hint="Your brand account handle (optional).">
            <Input value={seo.twitterSite} onChange={(v: string) => set("seo", "twitterSite", v)} placeholder="@clawdos_md" />
          </Field>
        </div>
      </div>

      {/* Branding */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <BarChart2 className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Brand Identity</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Site Name (OG siteName)">
            <Input value={platform.name} onChange={(v: string) => set("platform", "name", v)} placeholder="ClawdOS" />
          </Field>
          <Field label="Tagline">
            <Input value={platform.tagline} onChange={(v: string) => set("platform", "tagline", v)} placeholder="AI Agents Without Infrastructure" />
          </Field>
          <Field label="Logo URL">
            <Input value={branding.logoUrl} onChange={(v: string) => set("branding", "logoUrl", v)} placeholder="https://clawdos.com/logo.png" />
          </Field>
          <Field label="Favicon URL">
            <Input value={branding.faviconUrl} onChange={(v: string) => set("branding", "faviconUrl", v)} placeholder="https://clawdos.com/favicon.ico" />
          </Field>
          <Field label="Accent Color">
            <div className="flex gap-2 items-center">
              <input type="color" value={branding.accentColor || "#E23D28"} onChange={e => set("branding", "accentColor", e.target.value)}
                className="w-10 h-10 rounded-lg border cursor-pointer" style={{ borderColor: "var(--admin-border)", padding: 2 }} />
              <Input value={branding.accentColor} onChange={(v: string) => set("branding", "accentColor", v)} placeholder="#E23D28" />
            </div>
          </Field>
          <Field label="Footer Text">
            <Input value={branding.footerText} onChange={(v: string) => set("branding", "footerText", v)} placeholder="(c) 2026 ClawdOS" />
          </Field>
        </div>
      </div>

      {/* Site Content */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold" style={{ color: "var(--admin-text)" }}>Landing Page Content</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Hero Title">
            <Input value={content.heroTitle} onChange={(v: string) => set("content", "heroTitle", v)} placeholder="Your AI Agent, Always On" />
          </Field>
          <Field label="Hero Subtitle">
            <Input value={content.heroSubtitle} onChange={(v: string) => set("content", "heroSubtitle", v)} placeholder="Deploy your personal AI agent in seconds." />
          </Field>
          <Field label="CTA Button Text">
            <Input value={content.ctaText} onChange={(v: string) => set("content", "ctaText", v)} placeholder="Get Started" />
          </Field>
          <Field label="Login Page Note" hint="Small note shown below the login form.">
            <Input value={content.loginPageNote} onChange={(v: string) => set("content", "loginPageNote", v)} placeholder="Beta access only. Invite required." />
          </Field>
        </div>
      </div>

      {/* Quick links */}
      <div className="flex gap-3 flex-wrap">
        {[
          { label: "View sitemap.xml", href: "/sitemap.xml" },
          { label: "View robots.txt", href: "/robots.txt" },
        ].map(l => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium"
            style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text-secondary)" }}>
            <ExternalLink className="w-3 h-3" />{l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
