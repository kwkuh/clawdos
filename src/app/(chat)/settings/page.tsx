"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Bot, Key, Download, AlertTriangle, Check, Loader2, Trash2, Plus } from "lucide-react";

const models = [
  { id: "auto", name: "Auto Router", desc: "Smart routing based on prompt", cost: null },
  { id: "us/claude-opus-4-6", name: "Claude Opus 4.6", desc: "Vision, tools, reasoning", cost: "HIGH COST" },
  { id: "moonshotai/kimi-k2.5", name: "Kimi K2.5", desc: "Fast all-rounder", cost: "LOW COST" },
  { id: "gpt-5.2-chat-latest", name: "GPT-5.2", desc: "Code, reasoning, creative", cost: "MEDIUM COST" },
  { id: "anthropic/claude-opus-4-5-20251101", name: "Claude Opus 4.5", desc: "Strong reasoning", cost: "MEDIUM COST" },
];

const personalityOptions = [
  { id: "friendly", label: "Friendly & Warm" }, { id: "professional", label: "Professional" },
  { id: "creative", label: "Creative & Playful" }, { id: "technical", label: "Technical Expert" },
  { id: "mentor", label: "Mentor & Coach" }, { id: "assistant", label: "Executive Assistant" },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [agentName, setAgentName] = useState("Jarvis");
  const [personality, setPersonality] = useState("friendly");
  const [selectedModel, setSelectedModel] = useState("auto");
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState({ provider: "openai", key: "", label: "" });
  const [saving, setSaving] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [showPersonality, setShowPersonality] = useState(false);
  const [exportType, setExportType] = useState("full");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(d => {
      if (d.agentName) setAgentName(d.agentName);
      if (d.agentPersonality) setPersonality(d.agentPersonality);
    }).catch(() => {});
    fetch("/api/keys").then(r => r.json()).then(d => { if (Array.isArray(d)) setApiKeys(d); }).catch(() => {});
  }, []);

  const saveField = async (field: string, value: any) => {
    setSaving(field);
    const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [field]: value }) });
    if (res.ok) showToast("Saved!"); else showToast("Failed to save");
    setSaving(null);
  };

  const addApiKey = async () => {
    if (!newKey.key) return;
    const res = await fetch("/api/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: newKey.provider, apiKey: newKey.key, label: newKey.label }) });
    if (res.ok) { showToast("API key saved"); setNewKey({ provider: "openai", key: "", label: "" }); fetch("/api/keys").then(r => r.json()).then(d => { if (Array.isArray(d)) setApiKeys(d); }); }
    else showToast("Failed to save key");
  };

  const deleteApiKey = async (id: string) => {
    await fetch(`/api/keys?id=${id}`, { method: "DELETE" });
    setApiKeys(k => k.filter(x => x.id !== id));
    showToast("Key deleted");
  };

  const handleExport = async () => {
    setSaving("export");
    const res = await fetch(`/api/export?type=${exportType}`);
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `jarvis-export-${exportType}-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    setSaving(null); showToast("Exported!");
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (res.ok) { signOut({ callbackUrl: "/login" }); } else showToast("Failed to delete account");
  };

  const costColor = (cost: string | null) => {
    if (!cost) return "text-jarvis-accent bg-jarvis-accent/10";
    if (cost.includes("HIGH")) return "text-red-400 bg-red-500/10";
    if (cost.includes("MEDIUM")) return "text-amber-400 bg-amber-500/10";
    return "text-emerald-400 bg-emerald-500/10";
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm animate-fade-in">{toast}</div>}
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center"><User className="w-5 h-5 text-jarvis-text-secondary" /></div>
          <h1 className="text-display-sm text-jarvis-text-primary">Settings</h1>
        </div>

        {/* Profile */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <h2 className="text-caption text-jarvis-text-muted uppercase tracking-wider mb-4">Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-jarvis-accent/20 flex items-center justify-center text-jarvis-accent font-bold text-lg">{session?.user?.name?.[0]?.toUpperCase() || "?"}</div>
            <div><div className="text-body font-medium text-jarvis-text-primary">{session?.user?.name || "User"}</div><div className="text-body-sm text-jarvis-text-muted font-mono">{session?.user?.email}</div></div>
          </div>
        </div>

        {/* AI Agent */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-6">
          <div className="flex items-center gap-2"><Bot className="w-5 h-5 text-jarvis-text-secondary" /><h2 className="text-caption text-jarvis-text-muted uppercase tracking-wider">AI Agent</h2></div>
          <div>
            <label className="text-micro text-jarvis-text-muted uppercase tracking-wider block mb-2">Bot Name</label>
            <div className="flex gap-2">
              <input type="text" value={agentName} onChange={e => setAgentName(e.target.value)} className="input-glass flex-1" />
              <button onClick={() => saveField("agentName", agentName)} className="px-4 py-2 bg-white text-black rounded-xl text-body-sm font-medium hover:bg-white/90 transition-all flex items-center gap-1">
                {saving === "agentName" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
              </button>
            </div>
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted uppercase tracking-wider block mb-2">Personality</label>
            {showPersonality ? (
              <div className="grid grid-cols-2 gap-2">
                {personalityOptions.map(p => (
                  <button key={p.id} onClick={() => { setPersonality(p.id); setShowPersonality(false); saveField("agentPersonality", p.id); }}
                    className={`text-left p-3 rounded-xl border transition-all text-body-sm ${personality === p.id ? "border-jarvis-accent/40 bg-jarvis-accent/[0.06] text-jarvis-text-primary" : "border-white/[0.06] text-jarvis-text-secondary hover:border-white/[0.12]"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="input-glass flex-1">{personalityOptions.find(p => p.id === personality)?.label || personality}</div>
                <button onClick={() => setShowPersonality(true)} className="text-jarvis-accent text-body-sm font-medium hover:text-jarvis-accent-hover">Change</button>
              </div>
            )}
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted uppercase tracking-wider block mb-3">Model</label>
            <div className="space-y-2">
              {models.map(m => (
                <button key={m.id} onClick={() => setSelectedModel(m.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${selectedModel === m.id ? "border-jarvis-accent/30 bg-jarvis-accent/[0.05]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"}`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedModel === m.id ? "border-jarvis-accent" : "border-white/[0.15]"}`}>
                    {selectedModel === m.id && <div className="w-2.5 h-2.5 rounded-full bg-jarvis-accent" />}
                  </div>
                  <div className="flex-1"><div className="text-body-sm font-medium text-jarvis-text-primary">{m.name}</div><div className="text-micro text-jarvis-text-muted">{m.desc}</div></div>
                  {m.cost && <span className={`text-micro px-2 py-0.5 rounded-full font-medium ${costColor(m.cost)}`}>{m.cost}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* API Keys — BYOK */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center gap-2"><Key className="w-5 h-5 text-jarvis-text-secondary" /><h2 className="text-caption text-jarvis-text-muted uppercase tracking-wider">API Keys (BYOK)</h2></div>
          {apiKeys.length > 0 && (
            <div className="space-y-2">
              {apiKeys.map(k => (
                <div key={k.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div><span className="text-body-sm text-jarvis-text-primary font-medium">{k.provider}</span>{k.label && <span className="text-micro text-jarvis-text-muted ml-2">{k.label}</span>}</div>
                  <div className="flex items-center gap-2">
                    <span className={`text-micro px-2 py-0.5 rounded-full ${k.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-white/[0.06] text-jarvis-text-muted"}`}>{k.isActive ? "Active" : "Inactive"}</span>
                    <button onClick={() => deleteApiKey(k.id)} className="p-1 hover:bg-red-500/10 rounded"><Trash2 className="w-3 h-3 text-red-400" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-2">
            <div className="flex gap-2">
              <select value={newKey.provider} onChange={e => setNewKey(k => ({ ...k, provider: e.target.value }))} className="input-glass w-32">
                <option value="openai">OpenAI</option><option value="anthropic">Anthropic</option><option value="google">Google</option><option value="haimaker">Haimaker</option>
              </select>
              <input type="password" value={newKey.key} onChange={e => setNewKey(k => ({ ...k, key: e.target.value }))} placeholder="sk-..." className="input-glass flex-1 font-mono" />
              <button onClick={addApiKey} className="px-4 py-2 bg-white/[0.08] text-jarvis-text-primary rounded-xl text-body-sm font-medium hover:bg-white/[0.12] border border-white/[0.08] flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <p className="text-micro text-jarvis-text-muted">Keys are encrypted with AES-256 at rest.</p>
          </div>
        </div>

        {/* Export */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-caption text-jarvis-text-muted uppercase tracking-wider">Export Data</h2>
          <div className="grid grid-cols-4 gap-3">
            {(["full", "conversations", "config"] as const).map(t => (
              <button key={t} onClick={() => setExportType(t)}
                className={`p-3 rounded-xl border text-left transition-all ${exportType === t ? "border-white/[0.15] bg-white/[0.04]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"}`}>
                <Download className="w-4 h-4 text-jarvis-text-muted mb-1" />
                <div className="text-body-sm font-medium text-jarvis-text-primary capitalize">{t === "full" ? "Full Export" : t}</div>
              </button>
            ))}
          </div>
          <button onClick={handleExport} disabled={saving === "export"} className="w-full py-2.5 rounded-xl bg-white/[0.06] text-jarvis-text-secondary text-body-sm font-medium hover:bg-white/[0.1] border border-white/[0.06] flex items-center justify-center gap-2">
            {saving === "export" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export {exportType === "full" ? "Full Export" : exportType}
          </button>
        </div>

        {/* Danger Zone */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-caption text-amber-400 uppercase tracking-wider flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Danger Zone</h2>
          <div className="flex items-center justify-between">
            <div><div className="text-body-sm text-jarvis-text-primary">Delete Account</div><div className="text-micro text-jarvis-text-muted">Permanently delete your account and all data</div></div>
            {deleteConfirm ? (
              <div className="flex gap-2">
                <button onClick={handleDeleteAccount} className="px-4 py-1.5 rounded-lg bg-red-500 text-white text-body-sm font-medium">Confirm Delete</button>
                <button onClick={() => setDeleteConfirm(false)} className="px-4 py-1.5 rounded-lg bg-white/[0.06] text-jarvis-text-secondary text-body-sm">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setDeleteConfirm(true)} className="px-4 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-body-sm hover:bg-red-500/20 border border-red-500/15">Delete Account</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
