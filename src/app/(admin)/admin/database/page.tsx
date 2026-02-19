"use client";
import { useState, useEffect } from "react";
import { Database, RefreshCw, Loader2, Play, Table, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DatabasePage() {
  const [data, setData] = useState<any>({ tables: [], dbSize: {}, connections: {} });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
  const [result, setResult] = useState<any>(null);
  const [queryError, setQueryError] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    fetch("/api/admin/database").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const runQuery = async () => {
    setRunning(true); setQueryError(""); setResult(null);
    try {
      const res = await fetch("/api/admin/database", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
      const d = await res.json();
      if (d.error) setQueryError(d.error);
      else setResult(d);
    } catch (e: any) { setQueryError(e.message); }
    setRunning(false);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
          <Database className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1A1A1A]">Database</h1>
          <p className="text-body-sm text-[#9B9B9B]">PostgreSQL management — {data.dbSize?.size || "..."} total</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-4 text-center">
          <p className="text-lg font-bold text-[#1A1A1A]">{data.dbSize?.size || "—"}</p>
          <p className="text-[10px] text-[#9B9B9B]">Database Size</p>
        </div>
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-4 text-center">
          <p className="text-lg font-bold text-[#1A1A1A]">{data.tables?.length || 0}</p>
          <p className="text-[10px] text-[#9B9B9B]">Tables</p>
        </div>
        <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl p-4 text-center">
          <p className="text-lg font-bold text-[#1A1A1A]">{data.connections?.active || 0} / {data.connections?.total || 0}</p>
          <p className="text-[10px] text-[#9B9B9B]">Active / Total Connections</p>
        </div>
      </div>

      {/* Tables */}
      <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-black/[0.08]">
          <h3 className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-2"><Table className="w-4 h-4" /> Tables</h3>
        </div>
        <table className="w-full">
          <thead><tr className="border-b border-black/[0.08]">
            <th className="px-5 py-2.5 text-left text-[10px] text-[#9B9B9B] uppercase">Table</th>
            <th className="px-5 py-2.5 text-right text-[10px] text-[#9B9B9B] uppercase">Rows</th>
            <th className="px-5 py-2.5 text-right text-[10px] text-[#9B9B9B] uppercase">Size</th>
            <th className="px-5 py-2.5 text-right text-[10px] text-[#9B9B9B] uppercase">Columns</th>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={4} className="text-center py-8"><Loader2 className="w-5 h-5 animate-spin text-[#9B9B9B] mx-auto" /></td></tr> :
              data.tables.map((t: any) => (
                <tr key={t.name} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                  <td className="px-5 py-2.5 text-xs font-mono text-[#1A1A1A]">{t.name}</td>
                  <td className="px-5 py-2.5 text-right text-xs text-[#6B6B6B]">{t.rows?.toLocaleString()}</td>
                  <td className="px-5 py-2.5 text-right text-xs text-[#9B9B9B]">{t.size}</td>
                  <td className="px-5 py-2.5 text-right text-xs text-[#9B9B9B]">{t.columns}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Query Console */}
      <div className="bg-[#F7F7F8] border border-black/[0.08] rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[#1A1A1A]">Query Console (Read-Only)</h3>
        <textarea value={query} onChange={e => setQuery(e.target.value)}
          className="w-full h-24 bg-white/[0.02] border border-black/[0.08] rounded-xl p-3 text-xs font-mono text-[#1A1A1A] resize-none focus:outline-none focus:border-jarvis-accent/30"
          placeholder="SELECT * FROM ..." />
        <div className="flex items-center gap-3">
          <button onClick={runQuery} disabled={running} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-medium hover:bg-emerald-100 disabled:opacity-50">
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />} Run
          </button>
          {result && <span className="text-[10px] text-[#9B9B9B]">{result.rowCount} rows</span>}
          {queryError && <span className="text-[10px] text-red-600">{queryError}</span>}
        </div>
        {result?.result && (
          <div className="overflow-x-auto max-h-60">
            <table className="w-full">
              <thead><tr className="border-b border-black/[0.08]">
                {Object.keys(result.result[0] || {}).map(k => (
                  <th key={k} className="px-3 py-1.5 text-left text-[9px] text-[#9B9B9B] uppercase whitespace-nowrap">{k}</th>
                ))}
              </tr></thead>
              <tbody>
                {result.result.map((row: any, i: number) => (
                  <tr key={i} className="border-b border-white/[0.03]">
                    {Object.values(row).map((v: any, j) => (
                      <td key={j} className="px-3 py-1.5 text-[10px] font-mono text-[#6B6B6B] whitespace-nowrap">{String(v ?? "null")}</td>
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
