"use client";
import { useState, useEffect } from "react";
import { Database, RefreshCw, Loader2, Play, Table, AlertCircle } from "lucide-react";

export default function DatabasePage() {
  const [tables, setTables] = useState<any[]>([]);
  const [dbSize, setDbSize] = useState<any>({});
  const [connections, setConnections] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [query, setQuery] = useState("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
  const [result, setResult] = useState<any>(null);
  const [queryError, setQueryError] = useState("");
  const [running, setRunning] = useState(false);

  const load = async () => {
    setLoading(true); setFetchError("");
    try {
      const r = await fetch("/api/admin/database");
      const d = await r.json();
      if (d.error) { setFetchError(d.error); }
      else {
        setTables(Array.isArray(d.tables) ? d.tables : []);
        setDbSize(d.dbSize || {});
        setConnections(d.connections || {});
      }
    } catch (e: any) { setFetchError(e.message); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const runQuery = async () => {
    setRunning(true); setQueryError(""); setResult(null);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const d = await res.json();
      if (d.error) setQueryError(d.error);
      else setResult(d);
    } catch (e: any) { setQueryError(e.message); }
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(16,185,129,0.12)" }}>
            <Database className="w-5 h-5" style={{ color: "#10B981" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--admin-text)", fontFamily: "var(--font-instrument-serif, serif)" }}>Database</h1>
            <p className="text-sm" style={{ color: "var(--admin-text-muted)" }}>PostgreSQL * {dbSize?.size || "..."}</p>
          </div>
        </div>
        <button onClick={load} className="p-2 rounded-lg" style={{ border: "1px solid var(--admin-border)" }}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} style={{ color: "var(--admin-text-muted)" }} />
        </button>
      </div>

      {fetchError && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: "#EF4444" }} />
          <p className="text-sm" style={{ color: "#EF4444" }}>{fetchError}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Database Size", value: dbSize?.size || " - " },
          { label: "Tables", value: tables.length },
          { label: "Connections", value: connections?.active != null ? `${connections.active} / ${connections.total}` : " - " },
        ].map(s => (
          <div key={s.label} className="admin-card p-4 text-center">
            <p className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>{s.value}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tables */}
      <div className="admin-card overflow-hidden">
        <div className="px-5 py-3" style={{ borderBottom: "1px solid var(--admin-border)" }}>
          <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--admin-text)" }}>
            <Table className="w-4 h-4" /> Tables
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                {["Table", "Rows", "Size", "Columns"].map((h, i) => (
                  <th key={h} className={`px-5 py-2.5 text-[10px] uppercase font-semibold ${i === 0 ? "text-left" : "text-right"}`} style={{ color: "var(--admin-text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="text-center py-8"><Loader2 className="w-5 h-5 animate-spin mx-auto" style={{ color: "var(--admin-text-muted)" }} /></td></tr>
              ) : tables.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-sm" style={{ color: "var(--admin-text-muted)" }}>No tables found</td></tr>
              ) : tables.map((t: any) => (
                <tr key={t.name} style={{ borderBottom: "1px solid var(--admin-border)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--admin-hover)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                  <td className="px-5 py-2.5 text-xs font-mono" style={{ color: "var(--admin-text)" }}>{t.name}</td>
                  <td className="px-5 py-2.5 text-right text-xs" style={{ color: "var(--admin-text-secondary)" }}>{t.rows?.toLocaleString() ?? " - "}</td>
                  <td className="px-5 py-2.5 text-right text-xs" style={{ color: "var(--admin-text-muted)" }}>{t.size ?? " - "}</td>
                  <td className="px-5 py-2.5 text-right text-xs" style={{ color: "var(--admin-text-muted)" }}>{t.columns ?? " - "}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Query Console */}
      <div className="admin-card p-5 space-y-3">
        <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>Query Console (Read-Only)</h3>
        <textarea
          value={query}
          onChange={e => setQuery(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 rounded-xl text-xs font-mono resize-none focus:outline-none"
          style={{ background: "var(--admin-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text)" }}
          placeholder="SELECT * FROM ..."
        />
        <div className="flex items-center gap-3">
          <button onClick={runQuery} disabled={running}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50"
            style={{ background: "rgba(16,185,129,0.1)", color: "#10B981", border: "1px solid rgba(16,185,129,0.2)" }}>
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />} Run
          </button>
          {result && <span className="text-xs" style={{ color: "var(--admin-text-muted)" }}>{result.rowCount} rows</span>}
          {queryError && <span className="text-xs" style={{ color: "#EF4444" }}>{queryError}</span>}
        </div>

        {result?.result && Array.isArray(result.result) && result.result.length > 0 && (
          <div className="overflow-x-auto max-h-64 rounded-lg" style={{ border: "1px solid var(--admin-border)" }}>
            <table className="w-full">
              <thead style={{ position: "sticky", top: 0, background: "var(--admin-sidebar-bg)" }}>
                <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                  {Object.keys(result.result[0]).map(k => (
                    <th key={k} className="px-3 py-1.5 text-left text-[9px] uppercase font-semibold whitespace-nowrap" style={{ color: "var(--admin-text-muted)" }}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.result.map((row: any, i: number) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                    {Object.values(row).map((v: any, j) => (
                      <td key={j} className="px-3 py-1.5 text-[10px] font-mono whitespace-nowrap" style={{ color: "var(--admin-text-secondary)" }}>
                        {String(v ?? "null")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
