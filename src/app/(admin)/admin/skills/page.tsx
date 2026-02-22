"use client";
import { useState, useEffect, useCallback } from "react";
import { Zap, Save, Loader2, CheckCircle, ToggleLeft, ToggleRight, Search, Users, Lock, RefreshCw } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  Research: "#0EA5E9", Developer: "#8B5CF6", Productivity: "#10B981",
  "AI Tools": "#F59E0B", Intelligence: "#EC4899", Automation: "#EF4444",
  Channels: "#6366F1",
};

const TIER_BADGE: Record<string, { label: string; color: string }> = {
  all: { label: "All Plans", color: "#10B981" },
  claw: { label: "Claw+", color: "#0EA5E9" },
  claw_pro: { label: "Pro+", color: "#8B5CF6" },
};

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch("/api/admin/skills");
    const d = await r.json();
    setSkills(d.skills || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = (id: string, field: "enabled" | "userInstallable") => {
    setSkills(prev => prev.map(s => s.id === id ? { ...s, [field]: !s[field] } : s));
  };

  const save = async () => {
    setSaving(true);
    const bulk: any = {};
    skills.forEach(s => { bulk[s.id] = { enabled: s.enabled, userInstallable: s.userInstallable, systemPromptSnippet: s.systemPromptSnippet }; });
    const r = await fetch("/api/admin/skills", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bulk }),
    });
    showToast(r.ok ? "Skills saved!" : "Failed to save");
    setSaving(false);
  };

  const categories = ["All", ...Array.from(new Set(skills.map(s => s.category)))];
  const filtered = skills.filter(s =>
    (category === "All" || s.category === category) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.desc.toLowerCase().includes(search.toLowerCase()))
  );
  const enabledCount = skills.filter(s => s.enabled).length;

  return (
    <div className="space-y-6">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2" style={{ background: "var(--admin-accent)", color: "#fff" }}><CheckCircle className="w-4 h-4" />{toast}</div>}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Agent Skills</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>{enabledCount} of {skills.length} skills enabled · control what your agents can do</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2 rounded-lg" style={{ border: "1px solid var(--admin-border)" }}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} style={{ color: "var(--admin-text-muted)" }} />
          </button>
          <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium" style={{ background: "var(--admin-accent)", color: "white" }}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
          </button>
        </div>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "var(--admin-text-muted)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..." className="w-full pl-9 pr-3 py-2 rounded-lg text-sm" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }} />
        </div>
        <div className="flex gap-1 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: category === c ? "var(--admin-accent)" : "var(--admin-bg)", color: category === c ? "white" : "var(--admin-text-muted)", border: `1px solid ${category === c ? "var(--admin-accent)" : "var(--admin-border)"}` }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--admin-accent)" }} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(skill => {
            const catColor = CATEGORY_COLORS[skill.category] || "#6B7280";
            const tierBadge = TIER_BADGE[skill.tier] || TIER_BADGE.all;
            return (
              <div key={skill.id} className="admin-card p-5 space-y-4" style={{ opacity: skill.enabled ? 1 : 0.6 }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: catColor + "18" }}>
                      {skill.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>{skill.name}</p>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: catColor + "18", color: catColor }}>{skill.category}</span>
                    </div>
                  </div>
                  <button onClick={() => toggle(skill.id, "enabled")}
                    className="transition-all flex-shrink-0"
                    style={{ color: skill.enabled ? "var(--admin-accent)" : "var(--admin-text-muted)" }}>
                    {skill.enabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                  </button>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--admin-text-secondary)" }}>{skill.desc}</p>

                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "var(--admin-border)" }}>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: tierBadge.color + "18", color: tierBadge.color }}>{tierBadge.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs" style={{ color: "var(--admin-text-muted)" }}>User install</span>
                    <button onClick={() => toggle(skill.id, "userInstallable")} className="transition-all"
                      style={{ color: skill.userInstallable ? "#10B981" : "var(--admin-text-muted)" }}>
                      {skill.userInstallable ? <Users className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {skill.composioToolkit && (
                  <div className="px-3 py-2 rounded-lg text-xs" style={{ background: "var(--admin-bg)" }}>
                    <span style={{ color: "var(--admin-text-muted)" }}>Composio: </span>
                    <span className="font-mono" style={{ color: "var(--admin-accent)" }}>{skill.composioToolkit}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
