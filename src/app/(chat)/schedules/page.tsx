"use client";

import { useState, useEffect, useCallback } from "react";
import { Clock, Plus, Trash2, Edit2, Save, X, Play, Loader2, ToggleLeft, ToggleRight, CheckCircle, AlertCircle } from "lucide-react";

interface ScheduledTask {
  id: string; title: string; prompt: string; schedule: string;
  runAt: string | null; enabled: boolean; lastRunAt: string | null;
  lastResult: string | null; runCount: number; createdAt: string;
}

const SCHEDULE_OPTIONS = [
  { value: "0 9 * * *",   label: "Daily at 9am" },
  { value: "0 9 * * 1-5", label: "Weekdays at 9am" },
  { value: "0 9 * * 1",   label: "Weekly (Monday 9am)" },
  { value: "0 9 1 * *",   label: "Monthly (1st, 9am)" },
  { value: "0 * * * *",   label: "Every hour" },
  { value: "*/30 * * * *",label: "Every 30 minutes" },
  { value: "once",        label: "Run once (at specific time)" },
];

const SCHEDULE_LABELS: Record<string, string> = Object.fromEntries(SCHEDULE_OPTIONS.map(o => [o.value, o.label]));

export default function SchedulesPage() {
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [addTitle, setAddTitle] = useState("");
  const [addPrompt, setAddPrompt] = useState("");
  const [addSchedule, setAddSchedule] = useState("0 9 * * *");
  const [addRunAt, setAddRunAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editSchedule, setEditSchedule] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [expandResult, setExpandResult] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/schedules");
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (_e) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleAdd = async () => {
    if (!addTitle.trim() || !addPrompt.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: addTitle, prompt: addPrompt, schedule: addSchedule, runAt: addRunAt || undefined }),
      });
      if (res.ok) {
        showToast("Task created");
        setAddTitle(""); setAddPrompt(""); setAddSchedule("0 9 * * *"); setAddRunAt(""); setShowAdd(false);
        fetchTasks();
      }
    } finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!editId) return;
    setSaving(true);
    try {
      await fetch("/api/schedules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editId, title: editTitle, prompt: editPrompt, schedule: editSchedule }),
      });
      showToast("Updated"); setEditId(null); fetchTasks();
    } finally { setSaving(false); }
  };

  const toggleEnabled = async (t: ScheduledTask) => {
    await fetch("/api/schedules", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, enabled: !t.enabled }),
    });
    fetchTasks();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/schedules", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    showToast("Deleted"); setDeleteId(null); fetchTasks();
  };

  const startEdit = (t: ScheduledTask) => {
    setEditId(t.id); setEditTitle(t.title); setEditPrompt(t.prompt); setEditSchedule(t.schedule);
  };

  if (loading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 text-clawdos-accent animate-spin" /></div>;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-clawdos-accent text-white text-sm px-4 py-2.5 rounded-xl shadow-xl">{toast}</div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
              <Clock className="w-5 h-5 text-clawdos-text-secondary" />
            </div>
            <div>
              <h1 className="text-display-sm text-clawdos-text-primary">Scheduled Tasks</h1>
              <p className="text-micro text-clawdos-text-muted">{tasks.length} tasks * your agent runs prompts automatically</p>
            </div>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-sm flex items-center gap-1.5 px-4 py-2">
            <Plus className="w-3.5 h-3.5" /> New task
          </button>
        </div>

        {/* Add form */}
        {showAdd && (
          <div className="rounded-2xl border border-clawdos-accent/25 bg-clawdos-accent/[0.04] p-5 space-y-3">
            <input value={addTitle} onChange={e => setAddTitle(e.target.value)} placeholder="Task name (e.g. Daily briefing)"
              className="input-glass w-full text-sm" maxLength={100} />
            <textarea value={addPrompt} onChange={e => setAddPrompt(e.target.value)}
              placeholder="Prompt to run (e.g. Summarize my unread emails and what I should focus on today)"
              className="input-glass w-full text-sm resize-none" rows={4} maxLength={2000} />
            <div>
              <label className="text-micro text-clawdos-text-muted mb-1.5 block">Schedule</label>
              <select value={addSchedule} onChange={e => setAddSchedule(e.target.value)}
                className="input-glass w-full text-sm">
                {SCHEDULE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            {addSchedule === "once" && (
              <div>
                <label className="text-micro text-clawdos-text-muted mb-1.5 block">Run at</label>
                <input type="datetime-local" value={addRunAt} onChange={e => setAddRunAt(e.target.value)}
                  className="input-glass w-full text-sm" />
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={handleAdd} disabled={saving || !addTitle.trim() || !addPrompt.trim()}
                className="btn-primary text-sm px-4 py-2 flex items-center gap-1.5 disabled:opacity-50">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Create
              </button>
              <button onClick={() => setShowAdd(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {tasks.length === 0 && !showAdd && (
          <div className="text-center py-16">
            <Clock className="w-10 h-10 text-clawdos-text-muted mx-auto mb-4 opacity-40" />
            <p className="text-body-sm text-clawdos-text-muted">No scheduled tasks yet.</p>
            <p className="text-micro text-clawdos-text-muted mt-1">Your agent can run prompts automatically on a schedule.</p>
          </div>
        )}

        {/* Task list */}
        <div className="space-y-3">
          {tasks.map(t => {
            const isEditing = editId === t.id;
            const isDeleting = deleteId === t.id;
            return (
              <div key={t.id} className={`rounded-2xl border p-5 transition-all ${
                t.enabled ? "border-white/[0.08] bg-white/[0.02]" : "border-white/[0.04] bg-white/[0.01] opacity-60"
              }`}>
                {isEditing ? (
                  <div className="space-y-3">
                    <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      className="input-glass w-full text-sm font-medium" maxLength={100} />
                    <textarea value={editPrompt} onChange={e => setEditPrompt(e.target.value)}
                      className="input-glass w-full text-sm resize-none" rows={4} maxLength={2000} />
                    <select value={editSchedule} onChange={e => setEditSchedule(e.target.value)} className="input-glass w-full text-sm">
                      {SCHEDULE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <div className="flex gap-2">
                      <button onClick={handleEdit} disabled={saving} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1">
                        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                      </button>
                      <button onClick={() => setEditId(null)} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1">
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-body-sm font-semibold text-clawdos-text-primary">{t.title}</h3>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-clawdos-text-muted">
                            {SCHEDULE_LABELS[t.schedule] || t.schedule}
                          </span>
                          {t.runCount > 0 && (
                            <span className="text-[10px] text-clawdos-text-muted flex items-center gap-0.5">
                              <Play className="w-2.5 h-2.5" /> {t.runCount}
                            </span>
                          )}
                        </div>
                        <p className="text-body-sm text-clawdos-text-secondary line-clamp-2">{t.prompt}</p>

                        {/* Last result */}
                        {t.lastResult && (
                          <div className="mt-2">
                            <button onClick={() => setExpandResult(expandResult === t.id ? null : t.id)}
                              className="text-micro text-clawdos-accent hover:opacity-80 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Last run {t.lastRunAt ? new Date(t.lastRunAt).toLocaleString() : ""}  -  click to view
                            </button>
                            {expandResult === t.id && (
                              <div className="mt-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-clawdos-text-secondary whitespace-pre-wrap max-h-40 overflow-y-auto">
                                {t.lastResult}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                        <button onClick={() => toggleEnabled(t)} title={t.enabled ? "Disable" : "Enable"}
                          className="text-clawdos-accent hover:opacity-80 transition-opacity">
                          {t.enabled ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6 text-clawdos-text-muted" />}
                        </button>
                        <button onClick={() => startEdit(t)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                          <Edit2 className="w-3.5 h-3.5 text-clawdos-text-muted" />
                        </button>
                        <button onClick={() => setDeleteId(isDeleting ? null : t.id)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-red-400/70" />
                        </button>
                      </div>
                    </div>

                    {isDeleting && (
                      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center gap-3">
                        <p className="text-xs text-clawdos-text-muted flex-1">Delete this task?</p>
                        <button onClick={() => handleDelete(t.id)} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete</button>
                        <button onClick={() => setDeleteId(null)} className="text-xs text-clawdos-text-muted">Cancel</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-micro text-clawdos-text-muted pt-2">
          Scheduled tasks run via your agent and consume credits. Results appear here after each run.
        </p>
      </div>
    </div>
  );
}
