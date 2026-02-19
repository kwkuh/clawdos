"use client";
import { useEffect, useState } from "react";
import { Boxes, Zap, Route, Plus, Trash2, Edit3, Save, X, Key } from "lucide-react";
import { cn } from "@/lib/utils";

interface Model { id: string; name: string; reasoning?: boolean; cost?: { input: number; output: number }; contextWindow?: number; maxTokens?: number; }

export default function AdminModelsPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [routing, setRouting] = useState<{ primary: string; fallbacks: string[] }>({ primary: "", fallbacks: [] });
  const [provider, setProvider] = useState<any>({});
  const [editing, setEditing] = useState<Model|null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");
  const [editKey, setEditKey] = useState(false);
  const [apiKey, setApiKey] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchModels = async () => {
    const res = await fetch("/api/admin/models");
    const data = await res.json();
    setModels(data.models || []); setRouting(data.routing || { primary: "", fallbacks: [] }); setProvider(data.provider || {});
  };
  useEffect(() => { fetchModels(); }, []);

  const saveModel = async (model: Model) => {
    const res = await fetch("/api/admin/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model }) });
    if (res.ok) { showToast("Model saved"); setEditing(null); setAdding(false); fetchModels(); } else showToast("Failed to save");
  };

  const deleteModel = async (modelId: string) => {
    const res = await fetch("/api/admin/models", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ modelId }) });
    if (res.ok) { showToast("Model deleted"); fetchModels(); } else showToast("Failed to delete");
  };

  const saveRouting = async () => {
    const res = await fetch("/api/admin/models", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ primary: routing.primary, fallbacks: routing.fallbacks }) });
    if (res.ok) showToast("Routing updated — restart OpenClaw to apply"); else showToast("Failed to update");
  };

  const saveApiKey = async () => {
    const res = await fetch("/api/admin/models", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey }) });
    if (res.ok) { showToast("API key updated"); setEditKey(false); } else showToast("Failed");
  };

  const ModelForm = ({ model, onSave, onCancel }: { model?: Model; onSave: (m: Model) => void; onCancel: () => void }) => {
    const [f, setF] = useState<Model>(model || { id: "", name: "", reasoning: true, cost: { input: 0, output: 0 }, contextWindow: 128000, maxTokens: 32000 });
    return (
      <div className="bg-white/[0.03] p-4 rounded-xl space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-jarvis-text-muted">Model ID</label><input value={f.id} onChange={e => setF({...f, id: e.target.value})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" placeholder="e.g. gpt-4o" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Display Name</label><input value={f.name} onChange={e => setF({...f, name: e.target.value})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Input Cost ($/1M)</label><input type="number" step="0.01" value={f.cost?.input||0} onChange={e => setF({...f, cost: {...(f.cost||{input:0,output:0}), input: parseFloat(e.target.value)}})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Output Cost ($/1M)</label><input type="number" step="0.01" value={f.cost?.output||0} onChange={e => setF({...f, cost: {...(f.cost||{input:0,output:0}), output: parseFloat(e.target.value)}})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Context Window</label><input type="number" value={f.contextWindow||128000} onChange={e => setF({...f, contextWindow: parseInt(e.target.value)})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
          <div><label className="text-xs text-jarvis-text-muted">Max Tokens</label><input type="number" value={f.maxTokens||32000} onChange={e => setF({...f, maxTokens: parseInt(e.target.value)})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-lg text-sm text-jarvis-text-primary focus:outline-none" /></div>
        </div>
        <div className="flex gap-2 justify-end"><button onClick={onCancel} className="px-3 py-1.5 text-xs text-jarvis-text-secondary hover:bg-white/[0.06] rounded-lg">Cancel</button><button onClick={() => f.id && f.name && onSave(f)} className="px-3 py-1.5 text-xs bg-violet-500/20 text-violet-300 rounded-lg hover:bg-violet-500/30 flex items-center gap-1"><Save className="w-3 h-3" /> Save</button></div>
      </div>
    );
  };

  return (
    <div className="p-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm">{toast}</div>}

      <div className="mb-8"><h1 className="text-2xl font-bold text-jarvis-text-primary">Models & Routing</h1><p className="text-jarvis-text-secondary text-sm mt-1">Manage LLM models and routing configuration</p></div>

      <div className="glass-strong p-6 rounded-2xl mb-6">
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-jarvis-text-primary flex items-center gap-2"><Boxes className="w-5 h-5 text-violet-400" /> Provider</h2><button onClick={() => setEditKey(!editKey)} className="text-xs text-jarvis-text-secondary hover:text-jarvis-text-primary flex items-center gap-1"><Key className="w-3 h-3" /> {editKey ? "Cancel" : "Edit API Key"}</button></div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div><span className="text-jarvis-text-muted">Provider</span><p className="text-jarvis-text-primary font-medium">{provider.name || "haimaker"}</p></div>
          <div><span className="text-jarvis-text-muted">Base URL</span><p className="text-jarvis-text-primary font-mono text-xs">{provider.baseUrl}</p></div>
          <div><span className="text-jarvis-text-muted">Type</span><p className="text-jarvis-text-primary">{provider.api}</p></div>
        </div>
        {editKey && <div className="mt-4 flex gap-2"><input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="New API key..." className="flex-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none" /><button onClick={saveApiKey} className="px-4 py-2 bg-violet-500/20 text-violet-300 rounded-xl text-sm">Save</button></div>}
      </div>

      <div className="glass-strong p-6 rounded-2xl mb-6">
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-jarvis-text-primary flex items-center gap-2"><Route className="w-5 h-5 text-violet-400" /> Routing</h2><button onClick={saveRouting} className="text-xs bg-violet-500/20 text-violet-300 px-3 py-1.5 rounded-lg hover:bg-violet-500/30 flex items-center gap-1"><Save className="w-3 h-3" /> Save Routing</button></div>
        <div className="space-y-3">
          <div><label className="text-xs text-jarvis-text-muted">Primary Model</label><select value={routing.primary} onChange={e => setRouting({...routing, primary: e.target.value})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary">{models.map(m => <option key={m.id} value={`haimaker/${m.id}`}>{m.name} ({m.id})</option>)}</select></div>
          <div><label className="text-xs text-jarvis-text-muted">Fallback Models (comma-separated haimaker/model-id)</label><input value={routing.fallbacks.join(", ")} onChange={e => setRouting({...routing, fallbacks: e.target.value.split(",").map(s => s.trim()).filter(Boolean)})} className="w-full mt-1 px-3 py-2 bg-white/[0.04] border border-jarvis-border rounded-xl text-sm text-jarvis-text-primary focus:outline-none" /></div>
        </div>
      </div>

      <div className="glass-strong p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-jarvis-text-primary">Models ({models.length})</h2><button onClick={() => { setAdding(true); setEditing(null); }} className="text-xs bg-violet-500/20 text-violet-300 px-3 py-1.5 rounded-lg hover:bg-violet-500/30 flex items-center gap-1"><Plus className="w-3 h-3" /> Add Model</button></div>
        {adding && <div className="mb-4"><ModelForm onSave={saveModel} onCancel={() => setAdding(false)} /></div>}
        <div className="space-y-2">{models.map(m => (
          editing?.id === m.id ? <ModelForm key={m.id} model={m} onSave={saveModel} onCancel={() => setEditing(null)} /> :
          <div key={m.id} className="flex items-center justify-between px-4 py-3 bg-white/[0.03] rounded-xl">
            <div className="flex-1">
              <div className="flex items-center gap-2"><p className="text-sm font-medium text-jarvis-text-primary">{m.name}</p>{m.reasoning && <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400">Reasoning</span>}</div>
              <p className="text-xs text-jarvis-text-muted font-mono">{m.id}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-jarvis-text-secondary">${m.cost?.input || 0} / ${m.cost?.output || 0}</span>
              <span className="text-xs text-jarvis-text-muted">{((m.contextWindow||0)/1000).toFixed(0)}K ctx</span>
              <div className="flex gap-1">
                <button onClick={() => setEditing(m)} className="p-1.5 hover:bg-white/[0.06] rounded-lg"><Edit3 className="w-3.5 h-3.5 text-jarvis-text-muted" /></button>
                <button onClick={() => deleteModel(m.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
              </div>
            </div>
          </div>
        ))}</div>
      </div>
    </div>
  );
}
