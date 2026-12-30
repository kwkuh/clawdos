"use client";
import { useState, useEffect } from "react";
import { Terminal, Search, RefreshCw, Loader2, AlertTriangle, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LogsPage() {
  const [data, setData] = useState<any>({ logs: {}, errors: [], services: [] });
  const [loading, setLoading] = useState(true);
  const [service, setService] = useState("all");
  const [search, setSearch] = useState("");
  const [lines, setLines] = useState(100);

  const fetchLogs = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/logs?service=${service}&lines=${lines}&search=${search}`);
    setData(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, [service, lines]);

  const allLogs = Object.entries(data.logs || {}).flatMap(([svc, ls]: any) =>
    ls.map((l: string) => ({ service: svc, line: l }))
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clawdos-accent/20 to-clawdos-accent/5 flex items-center justify-center">
            <Terminal className="w-5 h-5 text-clawdos-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">System Logs</h1>
            <p className="text-body-sm text-[#9B9B9B]">Unified log viewer across all services</p>
          </div>
        </div>
        <button onClick={fetchLogs} className="p-2 rounded-lg hover:bg-black/[0.04]">
          <RefreshCw className={cn("w-4 h-4 text-[#9B9B9B]", loading && "animate-spin")} />
        </button>
      </div>

      {/* Error Summary */}
      {data.errors?.length > 0 && (
        <div className="bg-red-500/[0.05] border border-red-500/10 rounded-2xl p-4">
          <h3 className="text-xs font-semibold text-red-600 mb-2 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {data.errors.length} Errors Detected</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {data.errors.map((e: any, i: number) => (
              <div key={i} className="text-[10px] font-mono text-red-300/70 flex gap-2">
                <span className="text-red-600/50 flex-shrink-0">[{e.service}]</span>
                <span className="truncate">{e.line}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex gap-1">
          <button onClick={() => setService("all")} className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium", service === "all" ? "bg-[#E23D28]/[0.06] text-clawdos-accent" : "text-[#9B9B9B] hover:bg-black/[0.04]")}>All</button>
          {(data.services || []).map((s: string) => (
            <button key={s} onClick={() => setService(s.replace("clawdos-", ""))}
              className={cn("px-3 py-1.5 rounded-lg text-[11px] font-medium", service === s.replace("clawdos-", "") ? "bg-[#E23D28]/[0.06] text-clawdos-accent" : "text-[#9B9B9B] hover:bg-black/[0.04]")}>
              {s.replace("clawdos-", "")}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9B9B9B]" />
          <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && fetchLogs()} placeholder="Search logs..."
            className="w-full pl-8 pr-3 py-1.5 bg-white/[0.02] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A] focus:outline-none" />
        </div>
        <select value={lines} onChange={e => setLines(Number(e.target.value))} className="px-3 py-1.5 bg-white/[0.02] border border-black/[0.08] rounded-lg text-xs text-[#1A1A1A]">
          <option value={50}>50 lines</option><option value={100}>100 lines</option><option value={200}>200 lines</option><option value={500}>500 lines</option>
        </select>
      </div>

      {/* Log Output */}
      <div className="bg-[#F7F7F8] border border-black/[0.08] rounded-2xl overflow-hidden">
        {loading ? <div className="p-8 text-center"><Loader2 className="w-5 h-5 animate-spin text-[#9B9B9B] mx-auto" /></div> : (
          <pre className="p-5 text-[10px] font-mono leading-relaxed max-h-[600px] overflow-y-auto whitespace-pre-wrap">
            {allLogs.map((l, i) => (
              <div key={i} className={cn("py-0.5",
                l.line.match(/error|ERR|FATAL/i) ? "text-red-600/80" :
                l.line.match(/warn/i) ? "text-amber-600/80" : "text-[#9B9B9B]/60"
              )}>
                <span className="text-[#9B9B9B]/30 mr-2">[{l.service.replace("clawdos-", "")}]</span>
                {l.line}
              </div>
            ))}
          </pre>
        )}
      </div>
    </div>
  );
}
