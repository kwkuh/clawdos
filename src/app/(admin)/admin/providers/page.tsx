"use client";
import { useState, useEffect } from "react";
import { Server, Plus, Trash2, Eye, EyeOff, Check, Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProvidersPage() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showKeys, setShowKeys] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState({ name: "", displayName: "", baseUrl: "", apiKey: "", apiType: "openai-completions" });

  const fetchProviders = async () => {
    const res = await fetch("/api/admin/providers");
    const data = await res.json();
    setProviders(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchProviders(); }, []);

  const saveProvider = async (id: string) => {
    await fetch("/api/admin/providers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...editForm }) });
    setEditing(null);
    fetchProviders();
  };

  const addProvider = async () => {
    await fetch("/api/admin/providers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newForm) });
    setAdding(false);
    setNewForm({ name: "", displayName: "", baseUrl: "", apiKey: "", apiType: "openai-completions" });
    fetchProviders();
  };

  const deleteProvider = async (id: string) => {
    if (!confirm("Delete this provider and all its models?")) return;
    await fetch("/api/admin/providers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchProviders();
  };

  const toggleKey = (id: string) => {
    const next = new Set(showKeys);
    next.has(id) ? next.delete(id) : next.add(id);
    setShowKeys(next);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
            <Server className="w-5 h-5 text-jarvis-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary">LLM Providers</h1>
            <p className="text-body-sm text-jarvis-text-muted">Manage API providers and endpoints</p>
          </div>
        </div>
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-jarvis-accent/10 text-jarvis-accent text-xs font-medium hover:bg-jarvis-accent/20">
          <Plus className="w-3.5 h-3.5" /> Add Provider
        </button>
      </div>

      {loading ? <Loader2 className="w-6 h-6 animate-spin text-jarvis-text-muted mx-auto" /> : (
        <div className="space-y-4">
          {providers.map(p => (
            <div key={p.id} className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Server className={cn("w-5 h-5", p.isActive ? "text-emerald-400" : "text-jarvis-text-muted")} />
                  <div>
                    <h3 className="text-sm font-semibold text-jarvis-text-primary">{p.displayName || p.name}</h3>
                    <p className="text-[10px] text-jarvis-text-muted">{p.apiType} · {p.baseUrl}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[10px] px-2 py-0.5 rounded-full", p.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-white/[0.04] text-jarvis-text-muted")}>
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                  <button onClick={() => deleteProvider(p.id)} className="p-1.5 rounded-lg hover:bg-red-500/10"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">Base URL</label>
                  <input value={editing === p.id ? editForm.baseUrl : p.baseUrl}
                    onFocus={() => { setEditing(p.id); setEditForm({ baseUrl: p.baseUrl, apiKey: p.apiKey || "", apiType: p.apiType }); }}
                    onChange={e => setEditForm({ ...editForm, baseUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">API Key</label>
                  <div className="relative">
                    <input type={showKeys.has(p.id) ? "text" : "password"} value={editing === p.id ? editForm.apiKey : "••••••••"}
                      onFocus={() => { if (editing !== p.id) { setEditing(p.id); setEditForm({ baseUrl: p.baseUrl, apiKey: "", apiType: p.apiType }); } }}
                      onChange={e => setEditForm({ ...editForm, apiKey: e.target.value })}
                      className="w-full px-3 py-2 pr-8 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
                    <button onClick={() => toggleKey(p.id)} className="absolute right-2 top-1/2 -translate-y-1/2">
                      {showKeys.has(p.id) ? <EyeOff className="w-3.5 h-3.5 text-jarvis-text-muted" /> : <Eye className="w-3.5 h-3.5 text-jarvis-text-muted" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-jarvis-text-muted uppercase mb-1 block">API Type</label>
                  <select value={editing === p.id ? editForm.apiType : p.apiType}
                    onFocus={() => { if (editing !== p.id) { setEditing(p.id); setEditForm({ baseUrl: p.baseUrl, apiKey: "", apiType: p.apiType }); } }}
                    onChange={e => setEditForm({ ...editForm, apiType: e.target.value })}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary">
                    <option value="openai-completions">OpenAI Compatible</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google AI</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              {editing === p.id && (
                <div className="flex justify-end gap-2">
                  <button onClick={() => setEditing(null)} className="px-3 py-1.5 text-xs text-jarvis-text-muted hover:bg-white/[0.04] rounded-lg">Cancel</button>
                  <button onClick={() => saveProvider(p.id)} className="px-3 py-1.5 text-xs bg-jarvis-accent text-white rounded-lg hover:bg-jarvis-accent/90">Save</button>
                </div>
              )}
            </div>
          ))}

          {/* Add provider form */}
          {adding && (
            <div className="bg-jarvis-accent/[0.03] border border-jarvis-accent/10 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-jarvis-text-primary">New Provider</h3>
              <div className="grid grid-cols-2 gap-3">
                <input value={newForm.name} onChange={e => setNewForm({ ...newForm, name: e.target.value })} placeholder="name (e.g. openai)"
                  className="px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary" />
                <input value={newForm.displayName} onChange={e => setNewForm({ ...newForm, displayName: e.target.value })} placeholder="Display Name"
                  className="px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary" />
                <input value={newForm.baseUrl} onChange={e => setNewForm({ ...newForm, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1"
                  className="px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
                <input type="password" value={newForm.apiKey} onChange={e => setNewForm({ ...newForm, apiKey: e.target.value })} placeholder="API Key"
                  className="px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-jarvis-text-primary font-mono" />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setAdding(false)} className="px-3 py-1.5 text-xs text-jarvis-text-muted hover:bg-white/[0.04] rounded-lg">Cancel</button>
                <button onClick={addProvider} className="px-3 py-1.5 text-xs bg-jarvis-accent text-white rounded-lg hover:bg-jarvis-accent/90">Create</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
