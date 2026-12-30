"use client";
import { useState, useEffect, useCallback } from "react";
import { Puzzle, Search, CheckCircle, Plus, Lock, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

const CATEGORY_COLORS: Record<string, string> = {
  Research: "#0EA5E9", Developer: "#8B5CF6", Productivity: "#10B981",
  "AI Tools": "#F59E0B", Intelligence: "#EC4899", Automation: "#EF4444",
  Channels: "#6366F1", Development: "#F97316", Community: "#A855F7",
};

const TIER_ORDER: Record<string, number> = { all: 0, claw: 1, claw_pro: 2 };
const PLAN_TIER: Record<string, number> = { trial: 0, claw: 1, claw_pro: 2, claw_team: 2 };

export default function SkillsPage() {
  const { data: session } = useSession();
  const [skills, setSkills] = useState<any[]>([]);
  const [installed, setInstalled] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState<string | null>(null);
  const [tab, setTab] = useState<"installed" | "browse">("installed");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [userPlan, setUserPlan] = useState("trial");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [skillsRes, profileRes] = await Promise.all([
        fetch("/api/admin/skills?user=1").then(r => r.json()),
        fetch("/api/user/skills").then(r => r.json()).catch(() => ({ installed: {}, plan: "trial" })),
      ]);
      setSkills(skillsRes.skills || []);
      setInstalled(profileRes.installed || {});
      setUserPlan(profileRes.plan || "trial");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const install = async (skillId: string) => {
    setInstalling(skillId);
    try {
      const r = await fetch("/api/user/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId, action: "install" }),
      });
      const d = await r.json();
      if (d.success) {
        setInstalled(prev => ({ ...prev, [skillId]: true }));
        showToast("Skill installed! Your agent will use it in the next conversation.");
      } else {
        showToast(d.error || "Failed to install skill");
      }
    } finally { setInstalling(null); }
  };

  const uninstall = async (skillId: string) => {
    setInstalling(skillId);
    try {
      const r = await fetch("/api/user/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId, action: "uninstall" }),
      });
      const d = await r.json();
      if (d.success) {
        setInstalled(prev => ({ ...prev, [skillId]: false }));
        showToast("Skill removed.");
      }
    } finally { setInstalling(null); }
  };

  const userTierLevel = PLAN_TIER[userPlan] ?? 0;

  const canUseSkill = (skill: any) => {
    const needed = TIER_ORDER[skill.tier] ?? 0;
    return needed <= userTierLevel;
  };

  const categories = ["All", ...Array.from(new Set(skills.map((s: any) => s.category)))];
  const filtered = skills.filter((s: any) => {
    if (!s.enabled || !s.userCanInstall) return false;
    if (tab === "installed" && !installed[s.id]) return false;
    if (category !== "All" && s.category !== category) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const installedCount = skills.filter((s: any) => installed[s.id]).length;

  return (
    <div className="flex-1 overflow-y-auto">
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2"
          style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", backdropFilter: "blur(8px)" }}>
          <CheckCircle className="w-4 h-4" />{toast}
        </div>
      )}
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
            <Puzzle className="w-5 h-5 text-clawdos-text-secondary" />
          </div>
          <div className="flex-1">
            <h1 className="text-display-sm text-clawdos-text-primary">Skills</h1>
            <p className="text-body-sm text-clawdos-text-muted">{installedCount} installed * extend what your agent can do</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-white/[0.06]">
          {(["installed", "browse"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`pb-2.5 text-body-sm font-medium capitalize transition-all border-b-2 ${tab === t ? "text-clawdos-text-primary border-white" : "text-clawdos-text-muted border-transparent hover:text-clawdos-text-secondary"}`}>
              {t}{t === "installed" && installedCount > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-white/10">{installedCount}</span>}
            </button>
          ))}
        </div>

        {/* Search + Category filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-clawdos-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..." className="input-glass pl-10 w-full" />
          </div>
          {tab === "browse" && (
            <div className="flex gap-2 flex-wrap">
              {categories.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${category === c ? "bg-white text-black" : "text-clawdos-text-muted bg-white/[0.05] hover:bg-white/[0.1]"}`}>
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Skills grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-clawdos-text-muted" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Puzzle className="w-12 h-12 text-white/[0.08] mx-auto mb-4" />
            <p className="text-body font-medium text-clawdos-text-primary mb-1">
              {tab === "installed" ? "No skills installed yet" : "No skills found"}
            </p>
            <p className="text-body-sm text-clawdos-text-muted mb-4">
              {tab === "installed" ? "Browse the catalog and install your first skill." : "Try a different search or category."}
            </p>
            {tab === "installed" && (
              <button onClick={() => setTab("browse")} className="px-6 py-2.5 bg-white text-black rounded-xl text-body-sm font-medium hover:bg-white/90 transition-all">
                Browse Skills
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((skill: any) => {
              const catColor = CATEGORY_COLORS[skill.category] || "#6B7280";
              const isInstalled = installed[skill.id];
              const canUse = canUseSkill(skill);
              const isInstalling = installing === skill.id;

              return (
                <div key={skill.id} className="rounded-2xl p-4 space-y-3 transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: catColor + "18" }}>
                        {skill.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-body-sm font-semibold text-clawdos-text-primary">{skill.name}</p>
                          {skill.superpowers && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(249,115,22,0.15)", color: "#F97316", border: "1px solid rgba(249,115,22,0.25)" }}>SUPERPOWERS</span>
                          )}
                          {skill.community && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(168,85,247,0.15)", color: "#A855F7", border: "1px solid rgba(168,85,247,0.25)" }}>COMMUNITY</span>
                          )}
                        </div>
                        <span className="text-xs" style={{ color: catColor }}>{skill.category}</span>
                      </div>
                    </div>
                    {isInstalled ? (
                      <button onClick={() => uninstall(skill.id)} disabled={isInstalling}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
                        style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)" }}>
                        {isInstalling ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Installed
                      </button>
                    ) : canUse ? (
                      <button onClick={() => install(skill.id)} disabled={isInstalling}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                        style={{ background: "white", color: "black" }}>
                        {isInstalling ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                        Install
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.3)" }}>
                        <Lock className="w-3 h-3" />
                        {skill.tier === "claw" ? "Claw+" : "Pro+"}
                      </div>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-clawdos-text-muted">{skill.desc}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Upgrade CTA for locked skills */}
        {tab === "browse" && userTierLevel === 0 && (
          <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: "rgba(226,61,40,0.08)", border: "1px solid rgba(226,61,40,0.2)" }}>
            <div>
              <p className="text-body-sm font-medium text-clawdos-text-primary">Unlock all skills</p>
              <p className="text-xs text-clawdos-text-muted mt-0.5">Upgrade to Claw to unlock 10+ additional skills including GitHub, Notion, image generation, and more.</p>
            </div>
            <a href="/billing" className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap" style={{ background: "#E23D28", color: "white" }}>
              Upgrade
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
