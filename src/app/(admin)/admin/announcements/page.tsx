"use client";
import { useState, useEffect } from "react";
import { Megaphone, Save, Loader2, CheckCircle, AlertTriangle, Info, Zap, X } from "lucide-react";

const TYPES = [
  { id: "info", label: "Info", icon: Info, color: "#0EA5E9" },
  { id: "success", label: "Success", icon: CheckCircle, color: "#10B981" },
  { id: "warning", label: "Warning", icon: AlertTriangle, color: "#F59E0B" },
  { id: "promo", label: "Promo / CTA", icon: Zap, color: "#8B5CF6" },
];

export default function AnnouncementsPage() {
  const [ann, setAnn] = useState({ active: false, message: "", type: "info", link: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/admin/announcements?admin=1").then(r => r.json()).then(d => { setAnn(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/announcements", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ann),
    });
    showToast(res.ok ? "Saved!" : "Failed to save");
    setSaving(false);
  };

  const typeObj = TYPES.find(t => t.id === ann.type) || TYPES[0];

  if (loading) return <div className="flex items-center justify-center p-16"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>;

  return (
    <div className="space-y-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Announcement Banner</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>Show a banner to all users on the dashboard and chat. Great for maintenance notices, promotions, or product updates.</p>
        </div>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium" style={{ background: "var(--admin-accent)", color: "white" }}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
        </button>
      </div>

      {/* Toggle */}
      <div className="admin-card p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: ann.active ? "#FFF3F2" : "var(--admin-bg)" }}>
              <Megaphone className="w-5 h-5" style={{ color: ann.active ? "var(--admin-accent)" : "var(--admin-text-muted)" }} />
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>Banner Active</p>
              <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>{ann.active ? "Banner is live  -  all users will see it" : "Banner is hidden"}</p>
            </div>
          </div>
          <button onClick={() => setAnn(a => ({ ...a, active: !a.active }))}
            className="relative w-12 h-6 rounded-full transition-all duration-300"
            style={{ background: ann.active ? "var(--admin-accent)" : "var(--admin-border)" }}>
            <span className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300"
              style={{ left: ann.active ? "calc(100% - 20px)" : "4px" }} />
          </button>
        </div>

        {/* Type */}
        <div>
          <p className="text-xs font-medium mb-3" style={{ color: "var(--admin-text-muted)" }}>Banner Type</p>
          <div className="flex gap-2 flex-wrap">
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setAnn(a => ({ ...a, type: t.id }))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: ann.type === t.id ? t.color + "18" : "var(--admin-bg)",
                  border: `1px solid ${ann.type === t.id ? t.color : "var(--admin-border)"}`,
                  color: ann.type === t.id ? t.color : "var(--admin-text-muted)",
                }}>
                <t.icon className="w-3 h-3" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        <div className="space-y-1">
          <label className="text-xs font-medium" style={{ color: "var(--admin-text-muted)" }}>Message</label>
          <textarea value={ann.message} onChange={e => setAnn(a => ({ ...a, message: e.target.value }))}
            rows={3} maxLength={300} className="admin-input w-full resize-none"
            placeholder=" We just launched Claw Pro  -  10% bonus credits + priority support. Upgrade now!" />
          <p className="text-xs text-right" style={{ color: "var(--admin-text-muted)" }}>{ann.message.length}/300</p>
        </div>

        {/* Link */}
        <div className="space-y-1">
          <label className="text-xs font-medium" style={{ color: "var(--admin-text-muted)" }}>CTA Link (optional)</label>
          <input value={ann.link} onChange={e => setAnn(a => ({ ...a, link: e.target.value }))}
            className="admin-input w-full" placeholder="https://clawdos.com/billing or /billing" />
        </div>

        {/* Live Preview */}
        {ann.message && (
          <div>
            <p className="text-xs font-medium mb-2" style={{ color: "var(--admin-text-muted)" }}>Live Preview</p>
            <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: typeObj.color + "12", border: `1px solid ${typeObj.color}30` }}>
              <typeObj.icon className="w-4 h-4 flex-shrink-0" style={{ color: typeObj.color }} />
              <p className="text-sm flex-1" style={{ color: "var(--admin-text)" }}>{ann.message}</p>
              {ann.link && <a href={ann.link} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: typeObj.color, color: "white" }}>View {'->'}</a>}
              <X className="w-4 h-4 flex-shrink-0 cursor-pointer" style={{ color: "var(--admin-text-muted)" }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
