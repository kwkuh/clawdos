
"use client";
import { useState, useEffect, useCallback } from "react";
import { Save, Loader2, Plus, Trash2, Eye, EyeOff, RefreshCw, ChevronDown, DollarSign, AlertTriangle, Brain, ImageIcon, Wrench, GripVertical, Zap, Server, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Provider = { id: string; name: string; displayName: string; baseUrl: string; apiKey?: string; apiType: string; isActive: boolean; };
type Model = {
  id: string; providerId: string; modelId: string; displayName: string;
  costInput: number; costOutput: number; priceInput: number; priceOutput: number;
  contextWindow: number; maxTokens: number; reasoning: boolean; vision: boolean;
  tools: boolean; tier: string; isActive: boolean; sortOrder: number;
  providerName?: string;
};
type RoutingRule = { id: string; modelId: string; displayName: string; tier: string; providerName: string; isPrimary: boolean; isFallback: boolean; };

const API_TYPES = [
  { value: "openai-completions", label: "OpenAI Compatible" },
  { value: "anthropic", label: "Anthropic Native" },
  { value: "google", label: "Google AI" },
  { value: "custom", label: "Custom" },
];
const TIERS = ["light", "standard", "premium"];
function tierColor(t: string) { return t === "light" ? "text-emerald-400" : t === "standard" ? "text-blue-400" : "text-amber-400"; }
function tierBg(t: string) { return t === "light" ? "bg-emerald-500/10 text-emerald-400" : t === "standard" ? "bg-blue-500/10 text-blue-400" : "bg-amber-500/10 text-amber-400"; }
function marginPct(cost: number, price: number) { return price > 0 ? ((price - cost) / price * 100) : 0; }
function marginColor(m: number) { return m >= 60 ? "text-emerald-400" : m >= 40 ? "text-amber-400" : "text-red-400"; }

export default function ModelsPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [routing, setRouting] = useState<RoutingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState<"ok" | "err">("ok");

  // Provider form state
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [newProv, setNewProv] = useState({ name: "", displayName: "", baseUrl: "", apiKey: "", apiType: "openai-completions" });

  // Model form
  const [showAddModel, setShowAddModel] = useState(false);
  const [addModelTo, setAddModelTo] = useState("");
  const [newModel, setNewModel] = useState({ modelId: "", displayName: "", costInput: 0, costOutput: 0, priceInput: 0, priceOutput: 0, contextWindow: 128000, maxTokens: 32000, reasoning: false, vision: false, tools: false, tier: "standard" });
  const [autoMarkup, setAutoMarkup] = useState(true);

  // Edit state
  const [editingKey, setEditingKey] = useState<Record<string, boolean>>({});
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [syncing, setSyncing] = useState(false);

  const notify = (msg: string, type: "ok" | "err" = "ok") => { setToast(msg); setToastType(type); setTimeout(() => setToast(""), 3000); };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, mRes, rRes] = await Promise.all([
        fetch("/api/admin/providers"), fetch("/api/admin/models-config"), fetch("/api/admin/routing")
      ]);
      const pData = await pRes.json(); const mData = await mRes.json(); const rData = await rRes.json();
      setProviders(pData.providers || []);
      setModels((mData.models || []).map((m: any) => ({ ...m, costInput: Number(m.costInput), costOutput: Number(m.costOutput), priceInput: Number(m.priceInput), priceOutput: Number(m.priceOutput) })));
      setRouting(rData.rules || []);
    } catch { notify("Failed to load", "err"); }
    setLoading(false);
  }, []);
  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Provider actions
  const addProvider = async () => {
    if (!newProv.name || !newProv.baseUrl) return notify("Name and URL required", "err");
    const res = await fetch("/api/admin/providers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newProv) });
    if (res.ok) { notify("Provider added"); setShowAddProvider(false); setNewProv({ name: "", displayName: "", baseUrl: "", apiKey: "", apiType: "openai-completions" }); fetchAll(); }
    else { const d = await res.json(); notify(d.error || "Failed", "err"); }
  };
  const updateProvider = async (p: Provider, fields: Partial<Provider>) => {
    setSaving(s => ({ ...s, [p.id]: true }));
    const res = await fetch("/api/admin/providers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, ...fields }) });
    if (res.ok) { notify("Saved"); fetchAll(); } else notify("Failed", "err");
    setSaving(s => ({ ...s, [p.id]: false }));
  };
  const deleteProvider = async (id: string) => {
    if (!confirm("Delete this provider and ALL its models?")) return;
    await fetch(`/api/admin/providers?id=${id}`, { method: "DELETE" }); fetchAll(); notify("Provider deleted");
  };

  // Model actions
  const addModel = async () => {
    if (!newModel.modelId || !newModel.displayName) return notify("Model ID and name required", "err");
    const body = { ...newModel, providerId: addModelTo };
    if (autoMarkup) {
      const mult = newModel.tier === "light" ? 3 : 2.5;
      body.priceInput = Number((newModel.costInput * mult).toFixed(2));
      body.priceOutput = Number((newModel.costOutput * mult).toFixed(2));
    }
    const res = await fetch("/api/admin/models-config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) { notify("Model added"); setShowAddModel(false); setNewModel({ modelId: "", displayName: "", costInput: 0, costOutput: 0, priceInput: 0, priceOutput: 0, contextWindow: 128000, maxTokens: 32000, reasoning: false, vision: false, tools: false, tier: "standard" }); fetchAll(); }
    else { const d = await res.json(); notify(d.error || "Failed", "err"); }
  };
  const deleteModel = async (id: string) => { if (!confirm("Delete this model?")) return; await fetch(`/api/admin/models-config?id=${id}`, { method: "DELETE" }); fetchAll(); };
  const toggleModel = async (m: Model) => { await fetch("/api/admin/models-config", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id, isActive: !m.isActive }) }); fetchAll(); };

  // Routing actions
  const setAsPrimary = async (modelDbId: string) => {
    const newRules = [{ modelId: modelDbId, isPrimary: true, isFallback: false }, ...routing.filter(r => r.modelId !== modelDbId).map(r => ({ modelId: r.modelId, isPrimary: false, isFallback: true }))];
    await fetch("/api/admin/routing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rules: newRules }) }); fetchAll();
  };
  const addToRouting = async (modelDbId: string) => {
    const existing = routing.map(r => ({ modelId: r.modelId, isPrimary: r.isPrimary, isFallback: r.isFallback }));
    existing.push({ modelId: modelDbId, isPrimary: existing.length === 0, isFallback: existing.length > 0 });
    await fetch("/api/admin/routing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rules: existing }) }); fetchAll();
  };
  const removeFromRouting = async (modelDbId: string) => {
    const remaining = routing.filter(r => r.modelId !== modelDbId).map(r => ({ modelId: r.modelId, isPrimary: r.isPrimary, isFallback: r.isFallback }));
    await fetch("/api/admin/routing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rules: remaining }) }); fetchAll();
  };

  const syncToOpenClaw = async () => {
    setSyncing(true);
    const res = await fetch("/api/admin/routing", { method: "POST" });
    const d = await res.json();
    if (d.success) notify(`Synced: ${d.providers} providers, ${d.models} models. Restart OpenClaw to apply.`);
    else notify(d.error || "Sync failed", "err");
    setSyncing(false);
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Toast */}
      {toast && <div className={cn("fixed top-4 right-4 z-50 px-4 py-2 rounded-lg text-body-sm font-medium shadow-xl transition-all", toastType === "ok" ? "bg-emerald-500/90 text-white" : "bg-red-500/90 text-white")}>{toast}</div>}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-jarvis-text-primary">Models & Routing</h1>
          <p className="text-body-sm text-jarvis-text-muted mt-1">Configure LLM providers, models, and routing chain.</p>
        </div>
        <button onClick={syncToOpenClaw} disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-jarvis-accent text-white text-body-sm font-medium hover:bg-jarvis-accent/90 disabled:opacity-50">
          <RefreshCw className={cn("w-4 h-4", syncing && "animate-spin")} /> {syncing ? "Syncing..." : "Sync to OpenClaw"}
        </button>
      </div>

      {/* ====== SECTION 1: Endpoint Configuration (per provider) ====== */}
      {providers.map(p => {
        const pModels = models.filter(m => m.providerId === p.id);
        const isInRouting = (mid: string) => routing.some(r => r.modelId === mid);
        const primaryRule = routing.find(r => r.isPrimary);

        return (
          <div key={p.id} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden">
            {/* Provider Header */}
            <div className="px-6 py-4 border-b border-white/[0.06]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Server className="w-5 h-5 text-jarvis-accent" />
                  <h2 className="text-lg font-semibold text-jarvis-text-primary">{p.displayName}</h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-jarvis-text-muted font-mono">{p.apiType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => deleteProvider(p.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-jarvis-text-muted hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="space-y-3">
                {/* Base URL */}
                <div>
                  <label className="text-micro text-jarvis-text-muted block mb-1">Endpoint URL</label>
                  <input defaultValue={p.baseUrl}
                    onBlur={e => { if (e.target.value !== p.baseUrl) updateProvider(p, { baseUrl: e.target.value }); }}
                    className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary font-mono focus:outline-none focus:border-jarvis-accent/50" />
                </div>

                {/* API Key */}
                <div>
                  <label className="text-micro text-jarvis-text-muted block mb-1">
                    API Secret Key
                    {p.apiKey && <span className="text-emerald-400 ml-2">(configured)</span>}
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <input type={showKey[p.id] ? "text" : "password"}
                        defaultValue={p.apiKey || ""} placeholder="sk-..."
                        onBlur={e => { if (e.target.value && e.target.value !== p.apiKey) updateProvider(p, { apiKey: e.target.value }); }}
                        className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary font-mono focus:outline-none focus:border-jarvis-accent/50 pr-10" />
                      <button onClick={() => setShowKey(k => ({ ...k, [p.id]: !k[p.id] }))}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-jarvis-text-muted hover:text-jarvis-text-secondary">
                        {showKey[p.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* API Type */}
                <div>
                  <label className="text-micro text-jarvis-text-muted block mb-1">API Type</label>
                  <select defaultValue={p.apiType}
                    onChange={e => updateProvider(p, { apiType: e.target.value })}
                    className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary focus:outline-none focus:border-jarvis-accent/50">
                    {API_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <p className="text-[10px] text-jarvis-text-muted mt-1">OpenAI Compatible works with OpenRouter, Together, Groq, vLLM, Ollama, etc.</p>
                </div>
              </div>
            </div>

            {/* Models under this provider */}
            <div className="px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-body-sm font-medium text-jarvis-text-secondary">Models</h3>
                <button onClick={() => { setAddModelTo(p.id); setShowAddModel(true); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.04] text-micro text-jarvis-text-muted hover:bg-white/[0.08] hover:text-jarvis-text-secondary">
                  <Plus className="w-3 h-3" /> Add Model
                </button>
              </div>

              <div className="space-y-2">
                {pModels.map(m => {
                  const outM = marginPct(m.costOutput, m.priceOutput);
                  const inRouting = isInRouting(m.id);
                  const isPrimary = primaryRule?.modelId === m.id;
                  return (
                    <div key={m.id} className={cn("flex items-center gap-3 px-4 py-3 rounded-xl border transition-all",
                      isPrimary ? "border-jarvis-accent/30 bg-jarvis-accent/[0.04]" : "border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03]",
                      !m.isActive && "opacity-40"
                    )}>
                      {/* Model info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-body-sm font-medium text-jarvis-text-primary">{m.displayName}</span>
                          <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", tierBg(m.tier))}>{m.tier}</span>
                          {isPrimary && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-jarvis-accent/10 text-jarvis-accent font-medium">PRIMARY</span>}
                          {inRouting && !isPrimary && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.04] text-jarvis-text-muted font-medium">FALLBACK</span>}
                        </div>
                        <div className="text-[11px] text-jarvis-text-muted font-mono mt-0.5">{m.modelId}</div>
                        <div className="flex items-center gap-3 mt-1 text-[10px] text-jarvis-text-muted">
                          <span>Cost: ${m.costInput}/{m.costOutput}</span>
                          <span>Price: <span className="text-jarvis-text-secondary">${m.priceInput}/{m.priceOutput}</span></span>
                          <span className={marginColor(outM)}>Margin: {outM.toFixed(0)}%</span>
                          <span>{(m.contextWindow / 1000).toFixed(0)}K ctx</span>
                          <span>{(m.maxTokens / 1000).toFixed(0)}K max</span>
                          {m.reasoning && <Brain className="w-3 h-3 text-purple-400" />}
                          {m.vision && <ImageIcon className="w-3 h-3 text-blue-400" />}
                          {m.tools && <Wrench className="w-3 h-3 text-amber-400" />}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!inRouting && <button onClick={() => addToRouting(m.id)} title="Add to routing" className="px-2 py-1 rounded-lg text-[10px] bg-jarvis-accent/10 text-jarvis-accent hover:bg-jarvis-accent/20">Route</button>}
                        {inRouting && !isPrimary && <button onClick={() => setAsPrimary(m.id)} className="px-2 py-1 rounded-lg text-[10px] bg-jarvis-accent/10 text-jarvis-accent hover:bg-jarvis-accent/20">Set Primary</button>}
                        {inRouting && <button onClick={() => removeFromRouting(m.id)} title="Remove from routing" className="p-1 rounded-lg hover:bg-white/[0.06] text-jarvis-text-muted"><X className="w-3 h-3" /></button>}
                        <button onClick={() => toggleModel(m)} className="p-1 rounded-lg hover:bg-white/[0.06]">
                          {m.isActive ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-red-400" />}
                        </button>
                        <button onClick={() => deleteModel(m.id)} className="p-1 rounded-lg hover:bg-red-500/10 text-jarvis-text-muted hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  );
                })}
                {pModels.length === 0 && <p className="text-micro text-jarvis-text-muted text-center py-4">No models yet. Add one above.</p>}
              </div>
            </div>
          </div>
        );
      })}

      {/* ====== SECTION 2: Routing Chain ====== */}
      {routing.length > 0 && (
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl px-6 py-4">
          <h2 className="text-body-sm font-medium text-jarvis-text-secondary mb-3">Routing Priority</h2>
          <div className="space-y-1.5">
            {routing.map((r, i) => (
              <div key={r.id} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.01]">
                <span className="w-6 h-6 rounded-md bg-white/[0.06] flex items-center justify-center text-micro font-bold text-jarvis-text-muted">{i + 1}</span>
                <span className="text-body-sm text-jarvis-text-primary font-medium">{r.displayName}</span>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium", tierBg(r.tier))}>{r.tier}</span>
                {r.isPrimary && <Zap className="w-3.5 h-3.5 text-jarvis-accent" />}
                <span className="text-micro text-jarvis-text-muted ml-auto">{r.providerName}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ====== Add Provider Button ====== */}
      {!showAddProvider ? (
        <button onClick={() => setShowAddProvider(true)}
          className="w-full py-3 rounded-2xl border border-dashed border-white/[0.08] text-body-sm text-jarvis-text-muted hover:border-jarvis-accent/30 hover:text-jarvis-accent transition-all flex items-center justify-center gap-2">
          <Plus className="w-4 h-4" /> Add Another Provider
        </button>
      ) : (
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl px-6 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-body-sm font-medium text-jarvis-text-secondary">New Provider</h2>
            <button onClick={() => setShowAddProvider(false)} className="text-jarvis-text-muted hover:text-jarvis-text-secondary"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-micro text-jarvis-text-muted block mb-1">Name (slug)</label>
              <input value={newProv.name} onChange={e => setNewProv(p => ({ ...p, name: e.target.value }))} placeholder="openai"
                className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary font-mono focus:outline-none focus:border-jarvis-accent/50" />
            </div>
            <div>
              <label className="text-micro text-jarvis-text-muted block mb-1">Display Name</label>
              <input value={newProv.displayName} onChange={e => setNewProv(p => ({ ...p, displayName: e.target.value }))} placeholder="OpenAI"
                className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary focus:outline-none focus:border-jarvis-accent/50" />
            </div>
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted block mb-1">Base URL</label>
            <input value={newProv.baseUrl} onChange={e => setNewProv(p => ({ ...p, baseUrl: e.target.value }))} placeholder="https://api.openai.com/v1"
              className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary font-mono focus:outline-none focus:border-jarvis-accent/50" />
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted block mb-1">API Key</label>
            <input type="password" value={newProv.apiKey} onChange={e => setNewProv(p => ({ ...p, apiKey: e.target.value }))} placeholder="sk-..."
              className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary font-mono focus:outline-none focus:border-jarvis-accent/50" />
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted block mb-1">API Type</label>
            <select value={newProv.apiType} onChange={e => setNewProv(p => ({ ...p, apiType: e.target.value }))}
              className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2.5 text-body-sm text-jarvis-text-primary focus:outline-none focus:border-jarvis-accent/50">
              {API_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <button onClick={addProvider}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-jarvis-accent text-white text-body-sm font-medium hover:bg-jarvis-accent/90">
            <Save className="w-4 h-4" /> Save Provider
          </button>
        </div>
      )}

      {/* ====== Add Model Modal ====== */}
      {showAddModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModel(false)}>
          <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-2xl p-6 w-full max-w-lg space-y-4 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-jarvis-text-primary">Add Model</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-micro text-jarvis-text-muted block mb-1">Model ID</label>
                <input value={newModel.modelId} onChange={e => setNewModel(m => ({ ...m, modelId: e.target.value }))} placeholder="gpt-4o"
                  className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2 text-body-sm text-jarvis-text-primary font-mono focus:outline-none" />
              </div>
              <div>
                <label className="text-micro text-jarvis-text-muted block mb-1">Display Name</label>
                <input value={newModel.displayName} onChange={e => setNewModel(m => ({ ...m, displayName: e.target.value }))} placeholder="GPT-4o"
                  className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2 text-body-sm text-jarvis-text-primary focus:outline-none" />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-micro text-jarvis-text-muted">Tier</label>
              <div className="flex gap-1">
                {TIERS.map(t => (
                  <button key={t} onClick={() => setNewModel(m => ({ ...m, tier: t }))}
                    className={cn("px-2.5 py-1 rounded text-micro font-medium", newModel.tier === t ? tierBg(t) : "bg-white/[0.04] text-jarvis-text-muted hover:bg-white/[0.08]")}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="border border-white/[0.06] rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-micro text-jarvis-text-muted">Pricing (per 1M tokens)</span>
                <label className="flex items-center gap-1.5 text-micro text-jarvis-text-muted cursor-pointer">
                  <input type="checkbox" checked={autoMarkup} onChange={e => setAutoMarkup(e.target.checked)} className="rounded" />
                  Auto markup (2.5-3×)
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-jarvis-text-muted">Cost Input</label>
                  <div className="flex items-center gap-1"><span className="text-jarvis-text-muted text-micro">$</span>
                    <input type="number" step="0.01" value={newModel.costInput} onChange={e => setNewModel(m => ({ ...m, costInput: Number(e.target.value) }))}
                      className="w-full bg-white/[0.04] rounded px-2 py-1.5 text-micro text-jarvis-text-primary focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-jarvis-text-muted">Cost Output</label>
                  <div className="flex items-center gap-1"><span className="text-jarvis-text-muted text-micro">$</span>
                    <input type="number" step="0.01" value={newModel.costOutput} onChange={e => setNewModel(m => ({ ...m, costOutput: Number(e.target.value) }))}
                      className="w-full bg-white/[0.04] rounded px-2 py-1.5 text-micro text-jarvis-text-primary focus:outline-none" />
                  </div>
                </div>
              </div>
              {!autoMarkup && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-jarvis-text-muted">Price Input (user pays)</label>
                    <div className="flex items-center gap-1"><span className="text-jarvis-text-muted text-micro">$</span>
                      <input type="number" step="0.01" value={newModel.priceInput} onChange={e => setNewModel(m => ({ ...m, priceInput: Number(e.target.value) }))}
                        className="w-full bg-white/[0.04] rounded px-2 py-1.5 text-micro text-jarvis-text-primary focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-jarvis-text-muted">Price Output (user pays)</label>
                    <div className="flex items-center gap-1"><span className="text-jarvis-text-muted text-micro">$</span>
                      <input type="number" step="0.01" value={newModel.priceOutput} onChange={e => setNewModel(m => ({ ...m, priceOutput: Number(e.target.value) }))}
                        className="w-full bg-white/[0.04] rounded px-2 py-1.5 text-micro text-jarvis-text-primary focus:outline-none" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-micro text-jarvis-text-muted block mb-1">Max Context Tokens</label>
                <input type="number" value={newModel.contextWindow} onChange={e => setNewModel(m => ({ ...m, contextWindow: Number(e.target.value) }))}
                  className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2 text-body-sm text-jarvis-text-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-micro text-jarvis-text-muted block mb-1">Max Response Tokens</label>
                <input type="number" value={newModel.maxTokens} onChange={e => setNewModel(m => ({ ...m, maxTokens: Number(e.target.value) }))}
                  className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-2 text-body-sm text-jarvis-text-primary focus:outline-none" />
              </div>
            </div>

            <div className="flex gap-4">
              {[{ key: "reasoning", label: "Reasoning", icon: Brain }, { key: "vision", label: "Vision", icon: ImageIcon }, { key: "tools", label: "Tools", icon: Wrench }].map(({ key, label, icon: Icon }) => (
                <label key={key} className="flex items-center gap-1.5 text-micro text-jarvis-text-secondary cursor-pointer">
                  <input type="checkbox" checked={(newModel as any)[key]} onChange={e => setNewModel(m => ({ ...m, [key]: e.target.checked }))} className="rounded" />
                  <Icon className="w-3 h-3" /> {label}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowAddModel(false)} className="px-4 py-2 rounded-lg text-body-sm text-jarvis-text-muted hover:bg-white/[0.04]">Cancel</button>
              <button onClick={addModel} className="px-4 py-2 rounded-lg bg-jarvis-accent text-white text-body-sm font-medium hover:bg-jarvis-accent/90">
                <Save className="w-3.5 h-3.5 inline mr-1.5" /> Add Model
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

