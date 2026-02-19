"use client";
import { useState, useEffect } from "react";
import { Zap, Search, Code2, FileText, Mail, Calendar, BarChart2, Image, Brain, RefreshCw, Save } from "lucide-react";

const SKILL_ICONS: Record<string, any> = {
  webSearch: Search, codeExecution: Code2, fileAnalysis: FileText,
  emailDraft: Mail, calendarAssist: Calendar, dataAnalysis: BarChart2,
  imageGeneration: Image, memory: Brain,
};

export default function SkillsAdminPage() {
  const [skills, setSkills] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/appearance");
      const d = await r.json();
      setSkills(d.skills || {});
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = (key: string) => {
    setSkills(prev => ({ ...prev, [key]: { ...prev[key], enabled: !prev[key]?.enabled } }));
  };

  const save = async () => {
    setSaving(true); setMsg("");
    try {
      const r = await fetch("/api/admin/appearance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills }),
      });
      const d = await r.json();
      setMsg(d.ok ? "Skills saved" : d.error || "Error");
    } catch { setMsg("Failed to save"); }
    setSaving(false);
  };

  const skillKeys = Object.keys(skills);
  const enabledCount = skillKeys.filter(k => skills[k]?.enabled).length;

  return (
    <div className="admin-light p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[#1A1A1A]">Agent Skills</h1>
            <p className="text-sm text-[#6B7280]">{enabledCount} of {skillKeys.length} skills enabled</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="admin-btn flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button onClick={save} disabled={saving} className="admin-btn-primary flex items-center gap-2 px-4 py-2 rounded-xl">
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>

      {msg && <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm ${msg.includes("saved") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{msg}</div>}

      <div className="grid grid-cols-2 gap-4">
        {skillKeys.map(key => {
          const Icon = SKILL_ICONS[key] || Zap;
          const skill = skills[key];
          return (
            <div key={key} className={`admin-card p-5 rounded-2xl transition-all ${skill?.enabled ? "border-l-4 border-l-[#E23D28]" : ""}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${skill?.enabled ? "bg-[#E23D28]/10" : "bg-[#F7F7F8]"}`}>
                    <Icon className={`w-5 h-5 ${skill?.enabled ? "text-[#E23D28]" : "text-[#9CA3AF]"}`} />
                  </div>
                  <div>
                    <div className="font-medium text-[#1A1A1A] text-sm capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </div>
                    <div className="text-xs text-[#6B7280] mt-0.5">{skill?.description || ""}</div>
                  </div>
                </div>
                <button
                  onClick={() => toggle(key)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${skill?.enabled ? "bg-[#E23D28]" : "bg-[#E5E7EB]"}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${skill?.enabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {skillKeys.length === 0 && !loading && (
        <div className="text-center text-[#9CA3AF] py-12">
          <Zap className="w-8 h-8 mx-auto mb-2 opacity-40" />
          No skills configured yet
        </div>
      )}
    </div>
  );
}
