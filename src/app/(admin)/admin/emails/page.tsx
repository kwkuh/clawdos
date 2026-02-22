"use client";
import { useState, useEffect } from "react";
import { Mail, Send, Users, Loader2, CheckCircle, AlertCircle, TestTube, ChevronDown } from "lucide-react";

const PLANS = ["trial", "claw", "claw_pro", "claw_team"];
const PLAN_LABELS: Record<string, string> = { trial: "Trial", claw: "Claw $19", claw_pro: "Pro $49", claw_team: "Team $99" };

export default function EmailBroadcastPage() {
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [targetPlans, setTargetPlans] = useState<string[]>([]);
  const [testEmail, setTestEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recipientCount, setRecipientCount] = useState<number | null>(null);
  const [loadingCount, setLoadingCount] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const togglePlan = (p: string) => setTargetPlans(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  useEffect(() => {
    setLoadingCount(true);
    const params = targetPlans.length ? `?plans=${targetPlans.join(",")}` : "";
    fetch(`/api/admin/emails${params}`).then(r => r.json()).then(d => { setRecipientCount(d.total ?? 0); setLoadingCount(false); }).catch(() => setLoadingCount(false));
  }, [targetPlans]);

  const sendTest = async () => {
    if (!testEmail) { showToast("Enter test email first"); return; }
    if (!subject || !html) { showToast("Subject and HTML body required"); return; }
    setTesting(true);
    const res = await fetch("/api/admin/emails", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, html, testEmail }),
    });
    const data = await res.json();
    showToast(data.success ? "Test email sent!" : `Failed: ${data.error}`);
    setTesting(false);
  };

  const broadcast = async () => {
    if (!subject || !html) { showToast("Subject and HTML body required"); return; }
    if (!confirm(`Send to ${recipientCount} users?`)) return;
    setSending(true);
    setResult(null);
    const res = await fetch("/api/admin/emails", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, html, targetPlans: targetPlans.length ? targetPlans : undefined }),
    });
    const data = await res.json();
    setResult(data);
    setSending(false);
  };

  return (
    <div className="space-y-8">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 rounded-xl text-sm font-medium shadow-lg" style={{ background: "var(--admin-accent)", color: "#fff" }}>{toast}</div>}

      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Email Broadcast</h1>
        <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>Send emails to all users or a specific plan tier. Requires <code className="text-xs px-1 py-0.5 rounded" style={{ background: "var(--admin-bg)" }}>RESEND_API_KEY</code> in .env.</p>
      </div>

      {/* Recipients */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
            <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>Recipients</h2>
          </div>
          <div className="flex items-center gap-2">
            {loadingCount ? <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--admin-text-muted)" }} /> : (
              <span className="font-bold text-lg" style={{ color: "var(--admin-accent)" }}>{recipientCount?.toLocaleString()}</span>
            )}
            <span className="text-xs" style={{ color: "var(--admin-text-muted)" }}>users</span>
          </div>
        </div>
        <div>
          <p className="text-xs mb-3" style={{ color: "var(--admin-text-muted)" }}>Filter by plan (leave empty for all)</p>
          <div className="flex flex-wrap gap-2">
            {PLANS.map(p => (
              <button key={p} onClick={() => togglePlan(p)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: targetPlans.includes(p) ? "var(--admin-accent)" : "var(--admin-bg)",
                  color: targetPlans.includes(p) ? "white" : "var(--admin-text-muted)",
                  border: `1px solid ${targetPlans.includes(p) ? "var(--admin-accent)" : "var(--admin-border)"}`,
                }}>
                {PLAN_LABELS[p]}
              </button>
            ))}
          </div>
          {targetPlans.length === 0 && <p className="text-xs mt-2" style={{ color: "var(--admin-text-muted)" }}>All plans selected</p>}
        </div>
      </div>

      {/* Compose */}
      <div className="admin-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
          <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>Compose</h2>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium" style={{ color: "var(--admin-text-muted)" }}>Subject</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} className="admin-input w-full" placeholder="🚀 New features in Jarvis.md this week" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium" style={{ color: "var(--admin-text-muted)" }}>HTML Body</label>
          <p className="text-xs" style={{ color: "var(--admin-text-muted)", opacity: 0.7 }}>Use <code>{"{{name}}"}</code> for personalization. Plain HTML supported.</p>
          <textarea value={html} onChange={e => setHtml(e.target.value)} rows={12} className="admin-input w-full resize-y font-mono text-xs"
            placeholder={"<h2>Hi {{name}},</h2>\n<p>Here's what's new at Jarvis.md this week...</p>"} />
        </div>
      </div>

      {/* Preview */}
      {html && (
        <div className="admin-card p-6 space-y-3">
          <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>HTML Preview</h2>
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--admin-border)" }}>
            <div className="p-2 text-xs font-mono" style={{ background: "var(--admin-bg)", color: "var(--admin-text-muted)", borderBottom: "1px solid var(--admin-border)" }}>Subject: {subject}</div>
            <div className="p-4 bg-white" dangerouslySetInnerHTML={{ __html: html.replace(/\{\{name\}\}/g, "Alex") }} />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="admin-card p-6 space-y-4">
        <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>Send</h2>
        <div className="flex gap-3 flex-wrap">
          <div className="flex gap-2 flex-1 min-w-[240px]">
            <input value={testEmail} onChange={e => setTestEmail(e.target.value)} type="email" className="admin-input flex-1" placeholder="test@example.com" />
            <button onClick={sendTest} disabled={testing || !testEmail} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap" style={{ border: "1px solid var(--admin-border)", color: "var(--admin-text-secondary)", opacity: (testing || !testEmail) ? 0.6 : 1 }}>
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube className="w-4 h-4" />} Test Send
            </button>
          </div>
          <button onClick={broadcast} disabled={sending || !subject || !html}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "var(--admin-accent)", color: "white", opacity: (sending || !subject || !html) ? 0.6 : 1 }}>
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? "Sending..." : `Broadcast to ${recipientCount?.toLocaleString() || "..."} users`}
          </button>
        </div>

        {result && (
          <div className={`rounded-xl p-4 flex gap-3 ${result.success ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
            {result.success ? <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />}
            <div>
              <p className={`text-sm font-semibold ${result.success ? "text-emerald-800" : "text-red-800"}`}>{result.message || result.error}</p>
              {result.errors?.length > 0 && result.errors.map((e: string, i: number) => <p key={i} className="text-xs text-red-600 mt-1">{e}</p>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
