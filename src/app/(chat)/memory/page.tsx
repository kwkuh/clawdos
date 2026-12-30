"use client";

import { useState, useEffect, useCallback } from "react";
import { Brain, Plus, Trash2, Edit2, Save, X, Pin, PinOff, Loader2, Search, Tag } from "lucide-react";

interface Memory {
  id: string; title: string; content: string; tags: string[];
  pinned: boolean; createdAt: string; updatedAt: string;
}

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editTags, setEditTags] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addTitle, setAddTitle] = useState("");
  const [addContent, setAddContent] = useState("");
  const [addTags, setAddTags] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const fetchMemories = useCallback(async () => {
    try {
      const res = await fetch("/api/memory");
      const data = await res.json();
      setMemories(data.memories || []);
    } catch (_e) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchMemories(); }, [fetchMemories]);

  const handleAdd = async () => {
    if (!addTitle.trim() || !addContent.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: addTitle, content: addContent,
          tags: addTags.split(",").map(t => t.trim()).filter(Boolean),
        }),
      });
      if (res.ok) {
        showToast("Memory saved");
        setAddTitle(""); setAddContent(""); setAddTags(""); setShowAdd(false);
        fetchMemories();
      }
    } finally { setSaving(false); }
  };

  const handleEdit = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/memory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id, title: editTitle, content: editContent,
          tags: editTags.split(",").map(t => t.trim()).filter(Boolean),
        }),
      });
      if (res.ok) { showToast("Updated"); setEditId(null); fetchMemories(); }
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/memory", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    showToast("Deleted");
    setDeleteId(null);
    fetchMemories();
  };

  const handlePin = async (m: Memory) => {
    await fetch("/api/memory", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id, pinned: !m.pinned }) });
    fetchMemories();
  };

  const startEdit = (m: Memory) => {
    setEditId(m.id); setEditTitle(m.title); setEditContent(m.content); setEditTags(m.tags.join(", "));
  };

  const filtered = memories.filter(m =>
    !search || m.title.toLowerCase().includes(search.toLowerCase()) || m.content.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 text-clawdos-accent animate-spin" /></div>;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-clawdos-accent text-white text-sm px-4 py-2.5 rounded-xl shadow-xl">
            {toast}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
              <Brain className="w-5 h-5 text-clawdos-text-secondary" />
            </div>
            <div>
              <h1 className="text-display-sm text-clawdos-text-primary">Memory</h1>
              <p className="text-micro text-clawdos-text-muted">{memories.length} {memories.length === 1 ? "entry" : "entries"} * auto-loaded in every chat</p>
            </div>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-sm flex items-center gap-1.5 px-4 py-2">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        {/* Integration notice */}
        <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/15 px-4 py-3 flex items-start gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0 animate-pulse" />
          <p className="text-body-sm text-clawdos-text-secondary">
            <span className="font-medium text-emerald-400">Automatically active.</span>{" "}
            Every memory here is injected into your agent&apos;s context at the start of each conversation.
          </p>
        </div>


        {/* Search */}
        {memories.length > 3 && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-clawdos-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search memories..."
              className="input-glass pl-9 w-full text-sm" />
          </div>
        )}

        {/* Add form */}
        {showAdd && (
          <div className="rounded-2xl border border-clawdos-accent/25 bg-clawdos-accent/[0.04] p-5 space-y-3">
            <input value={addTitle} onChange={e => setAddTitle(e.target.value)} placeholder="Title (e.g. My API keys, Company context)"
              className="input-glass w-full text-sm" maxLength={120} />
            <textarea value={addContent} onChange={e => setAddContent(e.target.value)} placeholder="Content  -  your agent will know this in every conversation"
              className="input-glass w-full text-sm resize-none" rows={4} maxLength={4000} />
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-clawdos-text-muted" />
              <input value={addTags} onChange={e => setAddTags(e.target.value)} placeholder="Tags: work, personal, context (comma-separated)"
                className="input-glass pl-9 w-full text-sm" />
            </div>
            <div className="flex gap-2">
              <button onClick={handleAdd} disabled={saving || !addTitle.trim() || !addContent.trim()}
                className="btn-primary text-sm px-4 py-2 flex items-center gap-1.5 disabled:opacity-50">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save
              </button>
              <button onClick={() => setShowAdd(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {filtered.length === 0 && !showAdd && (
          <div className="text-center py-16">
            <Brain className="w-10 h-10 text-clawdos-text-muted mx-auto mb-4 opacity-40" />
            <p className="text-body-sm text-clawdos-text-muted">
              {search ? "No memories match your search" : "No memories yet. Add anything your agent should always know  -  it'll be available in every conversation."}
            </p>
          </div>
        )}

        {/* Memory list */}
        <div className="space-y-3">
          {filtered.map(m => {
            const isEditing = editId === m.id;
            const isDeleting = deleteId === m.id;
            return (
              <div key={m.id} className={`rounded-2xl border p-5 transition-all ${
                m.pinned ? "border-clawdos-accent/20 bg-clawdos-accent/[0.03]" : "border-white/[0.06] bg-white/[0.02]"
              }`}>
                {isEditing ? (
                  <div className="space-y-3">
                    <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      className="input-glass w-full text-sm font-medium" maxLength={120} />
                    <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
                      className="input-glass w-full text-sm resize-none" rows={4} maxLength={4000} />
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-clawdos-text-muted" />
                      <input value={editTags} onChange={e => setEditTags(e.target.value)}
                        className="input-glass pl-9 w-full text-sm" placeholder="Tags (comma-separated)" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(m.id)} disabled={saving}
                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1">
                        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                      </button>
                      <button onClick={() => setEditId(null)} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1">
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {m.pinned && <Pin className="w-3 h-3 text-clawdos-accent flex-shrink-0" />}
                          <h3 className="text-body-sm font-semibold text-clawdos-text-primary truncate">{m.title}</h3>
                        </div>
                        <p className="text-body-sm text-clawdos-text-secondary line-clamp-3 whitespace-pre-wrap">{m.content}</p>
                        {m.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {m.tags.map(t => (
                              <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-clawdos-text-muted">{t}</span>
                            ))}
                          </div>
                        )}
                        <p className="text-micro text-clawdos-text-muted mt-2">{new Date(m.updatedAt).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0 ml-2">
                        <button onClick={() => handlePin(m)} title={m.pinned ? "Unpin" : "Pin"} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                          {m.pinned ? <PinOff className="w-3.5 h-3.5 text-clawdos-accent" /> : <Pin className="w-3.5 h-3.5 text-clawdos-text-muted" />}
                        </button>
                        <button onClick={() => startEdit(m)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                          <Edit2 className="w-3.5 h-3.5 text-clawdos-text-muted" />
                        </button>
                        <button onClick={() => setDeleteId(isDeleting ? null : m.id)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-red-400/70" />
                        </button>
                      </div>
                    </div>
                    {isDeleting && (
                      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center gap-3">
                        <p className="text-xs text-clawdos-text-muted flex-1">Delete this memory?</p>
                        <button onClick={() => handleDelete(m.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium">Delete</button>
                        <button onClick={() => setDeleteId(null)} className="text-xs text-clawdos-text-muted hover:text-clawdos-text-secondary transition-colors">Cancel</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-micro text-clawdos-text-muted pt-2">
          All memories are injected into your agent's context at the start of each conversation.
        </p>
      </div>
    </div>
  );
}
