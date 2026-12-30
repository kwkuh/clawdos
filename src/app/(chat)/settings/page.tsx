"use client";

import { cn } from "@/lib/utils";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Bot, Key, Download, AlertTriangle, Check, Loader2, Trash2, Plus, ChevronDown, Globe, Send, Server, Brain, ImageIcon, Wrench } from "lucide-react";

// Models loaded dynamically from /api/models

const personalityOptions = [
  { id: "friendly", label: "Friendly & Warm" }, { id: "professional", label: "Professional" },
  { id: "creative", label: "Creative & Playful" }, { id: "technical", label: "Technical Expert" },
  { id: "mentor", label: "Mentor & Coach" }, { id: "assistant", label: "Executive Assistant" },
];



function ApiKeysSection({ apiKeys, onAdd, onDelete, newKey, setNewKey }: any) {
  const [providers, setProviders] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/models").then(r => r.json()).then(data => {
      setProviders(data.providers || []);
      setModels(data.models || []);
    }).catch(() => {});
  }, [apiKeys]); // Refresh when keys change

  const addKeyForProvider = async (providerName: string) => {
    if (!keyInput) return;
    setSaving(true);
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: providerName, apiKey: keyInput, label: `${providerName} key` }),
    });
    if (res.ok) {
      setKeyInput("");
      setAddingTo(null);
      // Trigger parent refresh
      onAdd();
    }
    setSaving(false);
  };

  const tierColor = (t: string) => t === "light" ? "text-emerald-400" : t === "premium" ? "text-amber-400" : "text-blue-400";
  const tierBg = (t: string) => t === "light" ? "bg-emerald-500/10 text-emerald-400" : t === "premium" ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400";

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      <h2 className="text-body-sm font-semibold text-clawdos-text-primary mb-1 flex items-center gap-2"><Key className="w-4 h-4" /> Bring Your Own Key</h2>
      <p className="text-micro text-clawdos-text-muted mb-4">Connect your own API keys to use models at cost. Platform fee only  -  no token markup.</p>

      <div className="space-y-3">
        {providers.map(p => {
          const pModels = models.filter((m: any) => m.provider === p.name);
          const hasKey = apiKeys.some((k: any) => k.provider === p.name);
          const userKey = apiKeys.find((k: any) => k.provider === p.name);
          const isExpanded = expandedProvider === p.name;
          const isAdding = addingTo === p.name;

          return (
            <div key={p.name} className={cn("border rounded-xl overflow-hidden transition-all",
              hasKey ? "border-emerald-500/20 bg-emerald-500/[0.02]" : "border-white/[0.06] bg-white/[0.01]")}>
              {/* Provider header */}
              <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02]"
                onClick={() => setExpandedProvider(isExpanded ? null : p.name)}>
                <Server className={cn("w-4 h-4", hasKey ? "text-emerald-400" : "text-clawdos-text-muted")} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-body-sm font-medium text-clawdos-text-primary">{p.displayName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.04] text-clawdos-text-muted">{p.modelCount} model{p.modelCount !== 1 ? "s" : ""}</span>
                    {hasKey && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">Connected</span>}
                  </div>
                  <div className="text-[10px] text-clawdos-text-muted mt-0.5">{p.apiType}</div>
                </div>
                <ChevronDown className={cn("w-4 h-4 text-clawdos-text-muted transition-transform", isExpanded && "rotate-180")} />
              </div>

              {/* Expanded: models + key management */}
              {isExpanded && (
                <div className="border-t border-white/[0.04] px-4 py-3 space-y-3">
                  {/* Models list */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-clawdos-text-muted uppercase">Available Models</span>
                    {pModels.map((m: any) => (
                      <div key={m.id} className="flex items-center gap-2 px-3 py-2 bg-white/[0.02] rounded-lg">
                        <span className="text-body-sm text-clawdos-text-primary">{m.name}</span>
                        <span className={cn("text-[10px] px-1 py-0.5 rounded font-medium", tierBg(m.tier))}>{m.tier}</span>
                        <div className="flex gap-1 ml-auto">
                          {m.reasoning && <Brain className="w-3 h-3 text-purple-400" />}
                          {m.vision && <ImageIcon className="w-3 h-3 text-blue-400" />}
                          {m.tools && <Wrench className="w-3 h-3 text-amber-400" />}
                        </div>
                        <span className="text-[10px] text-clawdos-text-muted">${m.priceInput}/${m.priceOutput}</span>
                      </div>
                    ))}
                  </div>

                  {/* Key management */}
                  {hasKey ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-500/[0.05] rounded-lg border border-emerald-500/10">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-micro text-emerald-400">API key configured</span>
                        {userKey?.label && <span className="text-micro text-clawdos-text-muted">({userKey.label})</span>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setAddingTo(p.name); }} className="px-2 py-1 text-[10px] text-clawdos-text-muted hover:text-clawdos-text-secondary rounded hover:bg-white/[0.06]">Update</button>
                        <button onClick={() => onDelete(userKey?.id)} className="p-1 hover:bg-red-500/10 rounded"><Trash2 className="w-3 h-3 text-red-400" /></button>
                      </div>
                    </div>
                  ) : (
                    !isAdding ? (
                      <button onClick={() => setAddingTo(p.name)}
                        className="w-full py-2 rounded-lg border border-dashed border-white/[0.08] text-micro text-clawdos-text-muted hover:border-clawdos-accent/30 hover:text-clawdos-accent transition-all flex items-center justify-center gap-1.5">
                        <Plus className="w-3 h-3" /> Add API Key
                      </button>
                    ) : null
                  )}

                  {/* Key input form */}
                  {isAdding && (
                    <div className="flex gap-2">
                      <input type="password" value={keyInput} onChange={e => setKeyInput(e.target.value)}
                        placeholder={`Paste your ${p.displayName} API key...`} autoFocus
                        className="flex-1 bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2 text-micro text-clawdos-text-primary font-mono focus:outline-none focus:border-clawdos-accent/50"
                        onKeyDown={e => { if (e.key === "Enter") addKeyForProvider(p.name); if (e.key === "Escape") { setAddingTo(null); setKeyInput(""); } }} />
                      <button onClick={() => addKeyForProvider(p.name)} disabled={saving || !keyInput}
                        className="px-3 py-2 rounded-lg bg-clawdos-accent text-white text-micro font-medium hover:bg-clawdos-accent/90 disabled:opacity-50">
                        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                      </button>
                      <button onClick={() => { setAddingTo(null); setKeyInput(""); }}
                        className="px-2 py-2 rounded-lg text-clawdos-text-muted hover:bg-white/[0.04] text-micro">Cancel</button>
                    </div>
                  )}

                  {/* BYOK benefit note */}
                  {!hasKey && (
                    <p className="text-[10px] text-clawdos-text-muted">
                      With your own key, you pay the provider directly  -  we only charge a small platform fee ($0.003/msg).
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {providers.length === 0 && (
          <p className="text-micro text-clawdos-text-muted text-center py-4">No providers configured yet. Contact admin.</p>
        )}
      </div>
    </div>
  );
}


export default function SettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [agentName, setAgentName] = useState("ClawdOS");
  const [personality, setPersonality] = useState("friendly");
  const [selectedModel, setSelectedModel] = useState("auto");
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState({ provider: "openai", key: "", label: "" });
  const [saving, setSaving] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [showPersonality, setShowPersonality] = useState(false);
  const [exportType, setExportType] = useState("full");
  const [models, setModels] = useState<{ id: string; name: string; desc?: string; cost?: string }[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [channel, setChannel] = useState("web");
  const [botToken, setBotToken] = useState("");
  const [savingChannel, setSavingChannel] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(d => {
      if (d.agentName) setAgentName(d.agentName);
      if (d.agentPersonality) setPersonality(d.agentPersonality);
      if (d.channel) setChannel(d.channel);
      if (d.telegramBotToken) setBotToken(d.telegramBotToken);
      if (d.selectedModel) setSelectedModel(d.selectedModel);
    }).catch(() => {});
    fetch("/api/keys").then(r => r.json()).then(d => { if (Array.isArray(d)) setApiKeys(d); }).catch(() => {});
    fetch("/api/models").then(r => r.json()).then(d => {
      const modelList = (d.models || []).map((m: any) => ({
        id: m.id,
        name: m.name,
        desc: m.provider ? `via ${m.provider}` : undefined,
        cost: m.costInput ? (m.costInput > 3 ? "HIGH" : m.costInput > 1 ? "MEDIUM" : "LOW") : undefined,
      }));
      // Prepend "Auto Router" option
      setModels([{ id: "auto", name: "Auto Router", desc: "Best model for each request" }, ...modelList]);
    }).catch(() => { setModels([{ id: "auto", name: "Auto Router", desc: "Best model for each request" }]); });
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

  const saveChannel = async () => {
    setSavingChannel(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channel, telegramBotToken: channel === "telegram-own" ? botToken : "" }),
    });
    if (res.ok) showToast("Channel saved!"); else showToast("Failed to save");
    setSavingChannel(false);
  };

  const handleExport = async () => {
    setSaving("export");
    const res = await fetch(`/api/export?type=${exportType}`);
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `clawdos-export-${exportType}-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    setSaving(null); showToast("Exported!");
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (res.ok) { signOut({ callbackUrl: "/login" }); } else showToast("Failed to delete account");
  };

  const costColor = (cost: string | null) => {
    if (!cost) return "text-clawdos-accent bg-clawdos-accent/10";
    if (cost.includes("HIGH")) return "text-red-400 bg-red-500/10";
    if (cost.includes("MEDIUM")) return "text-amber-400 bg-amber-500/10";
    return "text-emerald-400 bg-emerald-500/10";
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-clawdos-accent/20 text-clawdos-accent rounded-xl text-sm animate-fade-in">{toast}</div>}
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center"><User className="w-5 h-5 text-clawdos-text-secondary" /></div>
          <h1 className="text-display-sm text-clawdos-text-primary">Settings</h1>
        </div>

        {/* Profile */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <h2 className="text-caption text-clawdos-text-muted uppercase tracking-wider mb-4">Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-clawdos-accent/20 flex items-center justify-center text-clawdos-accent font-bold text-lg">{session?.user?.name?.[0]?.toUpperCase() || "?"}</div>
            <div><div className="text-body font-medium text-clawdos-text-primary">{session?.user?.name || "User"}</div><div className="text-body-sm text-clawdos-text-muted font-mono">{session?.user?.email}</div></div>
          </div>
        </div>

        {/* AI Agent */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-6">
          <div className="flex items-center gap-2"><Bot className="w-5 h-5 text-clawdos-text-secondary" /><h2 className="text-caption text-clawdos-text-muted uppercase tracking-wider">AI Agent</h2></div>
          <div>
            <label className="text-micro text-clawdos-text-muted uppercase tracking-wider block mb-2">Bot Name</label>
            <div className="flex gap-2">
              <input type="text" value={agentName} onChange={e => setAgentName(e.target.value)} className="input-glass flex-1" />
              <button onClick={() => saveField("agentName", agentName)} className="px-4 py-2 bg-white text-black rounded-xl text-body-sm font-medium hover:bg-white/90 transition-all flex items-center gap-1">
                {saving === "agentName" ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
              </button>
            </div>
          </div>
          <div>
            <label className="text-micro text-clawdos-text-muted uppercase tracking-wider block mb-2">Personality</label>
            {showPersonality ? (
              <div className="grid grid-cols-2 gap-2">
                {personalityOptions.map(p => (
                  <button key={p.id} onClick={() => { setPersonality(p.id); setShowPersonality(false); saveField("agentPersonality", p.id); }}
                    className={`text-left p-3 rounded-xl border transition-all text-body-sm ${personality === p.id ? "border-clawdos-accent/40 bg-clawdos-accent/[0.06] text-clawdos-text-primary" : "border-white/[0.06] text-clawdos-text-secondary hover:border-white/[0.12]"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="input-glass flex-1">{personalityOptions.find(p => p.id === personality)?.label || personality}</div>
                <button onClick={() => setShowPersonality(true)} className="text-clawdos-accent text-body-sm font-medium hover:text-clawdos-accent-hover">Change</button>
              </div>
            )}
          </div>
          <div>
            <label className="text-micro text-clawdos-text-muted uppercase tracking-wider block mb-3">Model</label>
            <div className="space-y-2">
              {models.map(m => (
                <button key={m.id} onClick={() => { setSelectedModel(m.id); saveField("selectedModel", m.id); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${selectedModel === m.id ? "border-clawdos-accent/30 bg-clawdos-accent/[0.05]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"}`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedModel === m.id ? "border-clawdos-accent" : "border-white/[0.15]"}`}>
                    {selectedModel === m.id && <div className="w-2.5 h-2.5 rounded-full bg-clawdos-accent" />}
                  </div>
                  <div className="flex-1"><div className="text-body-sm font-medium text-clawdos-text-primary">{m.name}</div><div className="text-micro text-clawdos-text-muted">{m.desc}</div></div>
                  {m.cost && <span className={`text-micro px-2 py-0.5 rounded-full font-medium ${costColor(m.cost)}`}>{m.cost}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* API Keys  -  BYOK */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center gap-2"><Key className="w-5 h-5 text-clawdos-text-secondary" /><h2 className="text-caption text-clawdos-text-muted uppercase tracking-wider">API Keys (BYOK)</h2></div>
          {apiKeys.length > 0 && (
            <div className="space-y-2">
              {apiKeys.map(k => (
                <div key={k.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div><span className="text-body-sm text-clawdos-text-primary font-medium">{k.provider}</span>{k.label && <span className="text-micro text-clawdos-text-muted ml-2">{k.label}</span>}</div>
                  <div className="flex items-center gap-2">
                    <span className={`text-micro px-2 py-0.5 rounded-full ${k.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-white/[0.06] text-clawdos-text-muted"}`}>{k.isActive ? "Active" : "Inactive"}</span>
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
              <button onClick={addApiKey} className="px-4 py-2 bg-white/[0.08] text-clawdos-text-primary rounded-xl text-body-sm font-medium hover:bg-white/[0.12] border border-white/[0.08] flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <p className="text-micro text-clawdos-text-muted">Keys are encrypted with AES-256 at rest.</p>
          </div>
        </div>

        {/* Channel */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-clawdos-text-secondary" />
            <h2 className="text-caption text-clawdos-text-muted uppercase tracking-wider">Channel</h2>
          </div>
          <p className="text-micro text-clawdos-text-muted -mt-2">Switch how you chat with your agent</p>
          <div className="space-y-2">
            {[
              { id: "web", label: "Web Chat", desc: "Chat in the browser", Icon: Globe, tag: "Default" },
              { id: "telegram-managed", label: "Telegram (Instant)", desc: "Shared bot  -  zero setup", Icon: Send, tag: "Easy" },
              { id: "telegram-own", label: "Telegram (Your Own Bot)", desc: "Personal bot via @BotFather", Icon: Bot, tag: "Custom" },
            ].map(({ id, label, desc, Icon, tag }) => (
              <button
                key={id}
                onClick={() => setChannel(id)}
                className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  channel === id
                    ? "bg-clawdos-accent/10 border-clawdos-accent/40"
                    : "bg-white/[0.02] border-white/[0.06] hover:border-white/15"
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${channel === id ? "bg-clawdos-accent/20" : "bg-white/5"}`}>
                  <Icon className={`w-4 h-4 ${channel === id ? "text-clawdos-accent" : "text-clawdos-text-secondary"}`} />
                </div>
                <div className="flex-1">
                  <div className="text-body-sm font-medium text-clawdos-text-primary">{label}</div>
                  <div className="text-micro text-clawdos-text-muted">{desc}</div>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${channel === id ? "bg-clawdos-accent/20 text-clawdos-accent" : "bg-white/5 text-clawdos-text-muted"}`}>{tag}</span>
              </button>
            ))}
          </div>
          {channel === "telegram-own" && (
            <div>
              <label className="text-micro text-clawdos-text-muted uppercase tracking-wider block mb-2">Bot Token from @BotFather</label>
              <input
                type="password"
                value={botToken}
                onChange={e => setBotToken(e.target.value)}
                className="input-glass w-full mb-1"
                placeholder="1234567890:ABCdefGHI..."
              />
              <p className="text-micro text-clawdos-text-muted">Open Telegram {'→'} @BotFather {'→'} /newbot {'→'} paste token here.</p>
            </div>
          )}
          <button
            onClick={saveChannel}
            disabled={savingChannel || (channel === "telegram-own" && botToken.trim().length < 10)}
            className="px-4 py-2 bg-white text-black rounded-xl text-body-sm font-medium hover:bg-white/90 transition-all flex items-center gap-1 disabled:opacity-40"
          >
            {savingChannel ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save Channel
          </button>
        </div>

        {/* Export */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-caption text-clawdos-text-muted uppercase tracking-wider">Export Data</h2>
          <div className="grid grid-cols-4 gap-3">
            {(["full", "conversations", "config"] as const).map(t => (
              <button key={t} onClick={() => setExportType(t)}
                className={`p-3 rounded-xl border text-left transition-all ${exportType === t ? "border-white/[0.15] bg-white/[0.04]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"}`}>
                <Download className="w-4 h-4 text-clawdos-text-muted mb-1" />
                <div className="text-body-sm font-medium text-clawdos-text-primary capitalize">{t === "full" ? "Full Export" : t}</div>
              </button>
            ))}
          </div>
          <button onClick={handleExport} disabled={saving === "export"} className="w-full py-2.5 rounded-xl bg-white/[0.06] text-clawdos-text-secondary text-body-sm font-medium hover:bg-white/[0.1] border border-white/[0.06] flex items-center justify-center gap-2">
            {saving === "export" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export {exportType === "full" ? "Full Export" : exportType}
          </button>
        </div>

        {/* Danger Zone */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-caption text-amber-400 uppercase tracking-wider flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Danger Zone</h2>
          <div className="flex items-center justify-between">
            <div><div className="text-body-sm text-clawdos-text-primary">Delete Account</div><div className="text-micro text-clawdos-text-muted">Permanently delete your account and all data</div></div>
            {deleteConfirm ? (
              <div className="flex gap-2">
                <button onClick={handleDeleteAccount} className="px-4 py-1.5 rounded-lg bg-red-500 text-white text-body-sm font-medium">Confirm Delete</button>
                <button onClick={() => setDeleteConfirm(false)} className="px-4 py-1.5 rounded-lg bg-white/[0.06] text-clawdos-text-secondary text-body-sm">Cancel</button>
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