"use client";

import { useState } from "react";
import { Download, Upload, FileSpreadsheet, FileJson, Users, CreditCard, MessageSquare, Activity, CheckCircle, AlertCircle, Loader2, Info } from "lucide-react";

const EXPORT_TYPES = [
  { id: "users", label: "Users", icon: Users, desc: "All accounts  -  plans, credits, agent config, Telegram status" },
  { id: "credits", label: "Credit Transactions", icon: CreditCard, desc: "Full credit history: topups, deductions, admin adjustments" },
  { id: "conversations", label: "Conversations", icon: MessageSquare, desc: "Conversation metadata + message counts per user" },
  { id: "activity", label: "Activity Log", icon: Activity, desc: "Admin & user events (requires ActivityLog migration)" },
];

export default function ExportImportPage() {
  const [exporting, setExporting] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const [dragOver, setDragOver] = useState(false);

  async function handleExport(type: string) {
    setExporting(type);
    try {
      const res = await fetch(`/api/admin/export?type=${type}&format=${format}`);
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url;
      a.download = `clawdos-${type}-${new Date().toISOString().slice(0,10)}.${format === "json" ? "json" : "csv"}`;
      a.click(); URL.revokeObjectURL(url);
    } catch (e: any) { alert("Export failed: " + e.message); }
    finally { setExporting(null); }
  }

  async function handleImport(file: File) {
    setImporting(true); setImportResult(null); setImportError(null);
    try {
      const text = await file.text();
      const isJson = file.name.endsWith(".json");
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": isJson ? "application/json" : "text/plain" },
        body: text,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      setImportResult(data);
    } catch (e: any) { setImportError(e.message); }
    finally { setImporting(false); }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Export & Import</h1>
        <p className="text-sm mt-1" style={{ color: "var(--admin-text-secondary)" }}>Download as clean CSV (Excel-ready with BOM) or JSON. Import users via CSV/JSON to bulk-create or update accounts.</p>
      </div>

      {/* Export */}
      <div className="admin-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-base" style={{ color: "var(--admin-text)" }}>Export Data</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>UTF-8 BOM included for correct Excel rendering</p>
          </div>
          <div className="flex items-center gap-1 rounded-lg p-1" style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)" }}>
            {(["csv","json"] as const).map(f => (
              <button key={f} onClick={() => setFormat(f)} className="px-3 py-1 rounded-md text-xs font-medium transition-all" style={{ background: format === f ? "white" : "transparent", color: format === f ? "var(--admin-accent)" : "var(--admin-text-muted)", boxShadow: format === f ? "0 1px 3px rgba(0,0,0,0.1)" : "none" }}>
                {f === "csv" ? <span className="flex items-center gap-1"><FileSpreadsheet className="w-3 h-3"/>CSV</span> : <span className="flex items-center gap-1"><FileJson className="w-3 h-3"/>JSON</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXPORT_TYPES.map(({ id, label, icon: Icon, desc }) => (
            <div key={id} className="rounded-xl border p-4 flex items-start gap-3" style={{ borderColor: "var(--admin-border)", background: "var(--admin-bg)" }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#FFF3F2" }}>
                <Icon className="w-4 h-4" style={{ color: "var(--admin-accent)" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>{label}</p>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--admin-text-muted)" }}>{desc}</p>
              </div>
              <button onClick={() => handleExport(id)} disabled={exporting === id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0 transition-all" style={{ background: "var(--admin-accent)", color: "white", opacity: exporting === id ? 0.6 : 1 }}>
                {exporting === id ? <Loader2 className="w-3 h-3 animate-spin"/> : <Download className="w-3 h-3"/>}
                {exporting === id ? "..." : format.toUpperCase()}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Import */}
      <div className="admin-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold text-base" style={{ color: "var(--admin-text)" }}>Import Users</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>Upload CSV or JSON. Existing emails {'→'} updated. New emails {'→'} created. Other entities not yet supported.</p>
        </div>
        <div className="rounded-lg p-3 flex gap-2" style={{ background: "var(--admin-bg)", borderLeft: "3px solid var(--admin-accent)" }}>
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--admin-accent)" }} />
          <div className="text-xs space-y-1" style={{ color: "var(--admin-text-secondary)" }}>
            <p><strong>CSV:</strong> email (required), name, plan (trial/claw/claw_pro/claw_team), credit_balance, trial_messages_limit, suspended (yes/no)</p>
            <p><strong>JSON:</strong> Array of objects with same keys. You can use the exported file directly as a template.</p>
          </div>
        </div>
        <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) handleImport(f); }}
          onClick={() => document.getElementById("import-file")?.click()}
          className="rounded-xl border-2 border-dashed p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all"
          style={{ borderColor: dragOver ? "var(--admin-accent)" : "var(--admin-border)", background: dragOver ? "#FFF3F2" : "var(--admin-bg)" }}>
          {importing ? <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--admin-accent)" }}/> : <Upload className="w-8 h-8" style={{ color: dragOver ? "var(--admin-accent)" : "var(--admin-text-muted)" }}/>}
          <div className="text-center">
            <p className="text-sm font-medium" style={{ color: "var(--admin-text)" }}>{importing ? "Processing..." : "Drop CSV or JSON here"}</p>
            <p className="text-xs mt-1" style={{ color: "var(--admin-text-muted)" }}>or click to browse</p>
          </div>
          <input id="import-file" type="file" accept=".csv,.json,.txt" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleImport(f); }} />
        </div>
        {importResult && (
          <div className="rounded-xl p-4 flex gap-3" style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5"/>
            <div>
              <p className="text-sm font-semibold text-green-800">{importResult.message}</p>
              <div className="mt-2 flex gap-4 text-xs text-green-700">
                <span>Created: <strong>{importResult.created}</strong></span>
                <span>Updated: <strong>{importResult.updated}</strong></span>
                <span>Skipped: <strong>{importResult.skipped}</strong></span>
                {importResult.errors?.length > 0 && <span className="text-red-600">Errors: <strong>{importResult.errors.length}</strong></span>}
              </div>
              {importResult.errors?.slice(0,5).map((e: string, i: number) => <p key={i} className="text-xs text-red-600 mt-1">{e}</p>)}
            </div>
          </div>
        )}
        {importError && (
          <div className="rounded-xl p-4 flex gap-3" style={{ background: "#FFF5F5", border: "1px solid #FCA5A5" }}>
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0"/>
            <p className="text-sm text-red-700">{importError}</p>
          </div>
        )}
      </div>
    </div>
  );
}
