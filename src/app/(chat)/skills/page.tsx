"use client";

import { Puzzle, Search } from "lucide-react";
import { useState } from "react";

const availableSkills = [
  { name: "Web Scraping", desc: "Browse the web and extract data from any page", installed: true },
  { name: "Email Management", desc: "Read, draft, and send emails on your behalf", installed: true },
  { name: "Calendar Sync", desc: "Create and manage calendar events", installed: false },
  { name: "File Handling", desc: "Upload, process, and analyze files", installed: false },
  { name: "Code Execution", desc: "Run Python, JavaScript, and shell scripts", installed: false },
  { name: "Image Generation", desc: "Create images from text descriptions", installed: false },
];

export default function SkillsPage() {
  const [tab, setTab] = useState<"installed" | "browse">("installed");
  const [search, setSearch] = useState("");

  const filtered = availableSkills.filter(s => 
    (tab === "installed" ? s.installed : true) && s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
            <Puzzle className="w-5 h-5 text-jarvis-text-secondary" />
          </div>
          <div className="flex-1">
            <h1 className="text-display-sm text-jarvis-text-primary">Skills</h1>
          </div>
          <span className="text-micro text-jarvis-text-muted">Want to configure a skill? Just ask your bot.</span>
        </div>

        <div className="flex items-center gap-4 border-b border-white/[0.06]">
          {(["installed", "browse"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`pb-2.5 text-body-sm font-medium capitalize transition-all border-b-2 ${tab === t ? "text-jarvis-text-primary border-white" : "text-jarvis-text-muted border-transparent hover:text-jarvis-text-secondary"}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-jarvis-text-muted" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..." className="input-glass pl-10" />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Puzzle className="w-12 h-12 text-white/[0.08] mx-auto mb-4" />
            <h3 className="text-body font-medium text-jarvis-text-primary mb-1">No skills found</h3>
            <p className="text-body-sm text-jarvis-text-muted mb-4">Browse available skills to extend your AI agent.</p>
            <button onClick={() => setTab("browse")} className="px-6 py-2.5 bg-white text-black rounded-xl text-body-sm font-medium hover:bg-white/90 transition-all">
              Browse Skills
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(s => (
              <div key={s.name} className="flex items-center gap-4 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1] transition-all">
                <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
                  <Puzzle className="w-5 h-5 text-jarvis-text-muted" />
                </div>
                <div className="flex-1">
                  <div className="text-body-sm font-medium text-jarvis-text-primary">{s.name}</div>
                  <div className="text-micro text-jarvis-text-muted">{s.desc}</div>
                </div>
                <button className={`px-3 py-1.5 rounded-lg text-body-sm font-medium transition-all ${s.installed ? "bg-jarvis-accent/15 text-jarvis-accent border border-jarvis-accent/20" : "bg-white/[0.06] text-jarvis-text-secondary border border-white/[0.06] hover:bg-white/[0.1]"}`}>
                  {s.installed ? "Installed" : "Install"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
