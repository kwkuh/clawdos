"use client";
import { useEffect, useState, useMemo, Fragment } from "react";
import { AlertTriangle, AlertCircle, Info, RefreshCw, Loader2, Cpu, HardDrive, Database, Server, Activity, DollarSign, TrendingUp, Users, MessageSquare, Zap, ChevronDown, ChevronUp, Clock, Pause, Key, Trash2, RotateCcw, Crown, Bot, Terminal } from "lucide-react";

function fmtB(b: number) { if(!b) return "0 B"; if(b<1024) return b+" B"; if(b<1048576) return (b/1024).toFixed(1)+" KB"; if(b<1073741824) return (b/1048576).toFixed(1)+" MB"; return (b/1073741824).toFixed(2)+" GB"; }
function fmtUp(s: number) { const d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60); return d>0?`${d}d ${h}h`:h>0?`${h}h ${m}m`:`${m}m`; }
function timeAgo(d: string|Date) { const s=Math.floor((Date.now()-new Date(d).getTime())/1000); if(s<60) return "now"; if(s<3600) return Math.floor(s/60)+"m"; if(s<86400) return Math.floor(s/3600)+"h"; return Math.floor(s/86400)+"d"; }
function pctColor(p: number) { return p>=90?"text-red-400":p>=75?"text-amber-400":"text-emerald-400"; }
function pctBg(p: number) { return p>=90?"bg-red-400":p>=75?"bg-amber-400":"bg-emerald-400"; }

function Gauge({ label, pct, detail, icon: Icon, color }: any) {
  const r=40, c=2*Math.PI*r, fill=c*(1-pct/100);
  return (
    <div className="glass-strong p-4 rounded-2xl flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
          <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={fill}
            className={`transition-all duration-700 ${pctColor(pct)}`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-lg font-bold ${pctColor(pct)}`}>{pct}%</span>
        </div>
      </div>
      <div className="mt-2 text-center">
        <div className="flex items-center justify-center gap-1"><Icon className={`w-3.5 h-3.5 ${color}`} /><span className="text-xs font-medium text-jarvis-text-primary">{label}</span></div>
        <p className="text-[10px] text-jarvis-text-muted mt-0.5">{detail}</p>
      </div>
    </div>
  );
}

function AlertCard({ alert }: { alert: any }) {
  const cfg: Record<string, any> = {
    critical: { icon: AlertTriangle, bg: "bg-red-500/10 border-red-500/20", text: "text-red-400", iconColor: "text-red-400" },
    warning: { icon: AlertCircle, bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-400", iconColor: "text-amber-400" },
    info: { icon: Info, bg: "bg-blue-500/10 border-blue-500/20", text: "text-blue-400", iconColor: "text-blue-400" },
  };
  const c = cfg[alert.level] || cfg.info;
  const Icon = c.icon;
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${c.bg}`}>
      <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${c.iconColor}`} />
      <div><p className={`text-xs font-semibold ${c.text}`}>{alert.title}</p><p className="text-[10px] text-jarvis-text-muted mt-0.5">{alert.detail}</p></div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [d, setD] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string|null>(null);
  const [logTarget, setLogTarget] = useState<string|null>(null);
  const [logContent, setLogContent] = useState("");
  const [actionLoading, setActionLoading] = useState<string|null>(null);
  const [toast, setToast] = useState("");

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3000); };
  const refresh = () => { setLoading(true); fetch("/api/admin/overview").then(r=>r.json()).then(data=>{ setD(data); setLoading(false); }).catch(()=>setLoading(false)); };
  useEffect(()=>{ refresh(); },[]);

  const execInstanceAction = async (action: string, userId: string, extra?: any) => {
    setActionLoading(userId+action);
    try { const r=await fetch("/api/admin/instances",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,userId,data:extra})}); if(r.ok){showToast("Done");refresh();}else showToast("Failed"); } catch{showToast("Error");}
    setActionLoading(null);
  };
  const execSystemAction = async (action: string, target?: string) => {
    setActionLoading(target||action);
    try { const r=await fetch("/api/admin/system",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,target})}); const data=await r.json(); if(action==="logs"){setLogContent(data.logs||"No logs");setLogTarget(target||null);} else{showToast("Done");refresh();} } catch{showToast("Error");}
    setActionLoading(null);
  };

  if (loading && !d) return <div className="flex-1 flex items-center justify-center p-8"><Loader2 className="w-6 h-6 text-jarvis-accent animate-spin" /></div>;

  const sys = d?.system; const t = d?.totals; const tr = d?.trends;
  const instances = d?.instances || [];
  const alerts = d?.alerts || [];
  const critCount = alerts.filter((a:any)=>a.level==="critical").length;
  const warnCount = alerts.filter((a:any)=>a.level==="warning").length;
  const cpuPct = sys ? Math.min(Math.round((sys.cpu.load.m1 / sys.cpu.cores) * 100), 100) : 0;

  return (
    <div className="p-8 space-y-6">
      {toast && <div className="fixed top-4 right-4 z-50 px-4 py-2 bg-jarvis-accent/20 text-jarvis-accent rounded-xl text-sm">{toast}</div>}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-jarvis-text-primary">Command Center</h1>
          <p className="text-jarvis-text-secondary text-sm mt-1">System health + instance resources + alerts</p>
        </div>
        <div className="flex items-center gap-3">
          {critCount > 0 && <span className="px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 text-xs font-semibold border border-red-500/20">{critCount} critical</span>}
          {warnCount > 0 && <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-semibold border border-amber-500/20">{warnCount} warning</span>}
          <button onClick={refresh} className="flex items-center gap-2 px-4 py-2 glass glass-hover rounded-xl text-sm text-jarvis-text-primary"><RefreshCw className={`w-4 h-4 ${loading?"animate-spin":""}`} /> Refresh</button>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (alerts[0].title !== "All systems healthy") && (
        <div className="space-y-2">
          {alerts.filter((a:any)=>a.level==="critical").map((a:any,i:number)=>(<AlertCard key={"c"+i} alert={a} />))}
          {alerts.filter((a:any)=>a.level==="warning").map((a:any,i:number)=>(<AlertCard key={"w"+i} alert={a} />))}
          {alerts.filter((a:any)=>a.level==="info").map((a:any,i:number)=>(<AlertCard key={"i"+i} alert={a} />))}
        </div>
      )}

      {/* System Gauges + Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <Gauge label="CPU" pct={cpuPct} detail={`Load ${sys?.cpu.load.m1} / ${sys?.cpu.cores} cores`} icon={Cpu} color="text-blue-400" />
        <Gauge label="Memory" pct={sys?.memory.pct||0} detail={`${fmtB(sys?.memory.used||0)} / ${fmtB(sys?.memory.total||0)}`} icon={HardDrive} color="text-emerald-400" />
        <Gauge label="Disk" pct={sys?.disk.pct||0} detail={`${sys?.disk.used} / ${sys?.disk.total}`} icon={Database} color="text-purple-400" />
        {/* Key numbers */}
        <div className="glass-strong p-4 rounded-2xl">
          <div className="flex items-center gap-1.5 mb-2"><Users className="w-3.5 h-3.5 text-blue-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">Instances</span></div>
          <p className="text-xl font-bold text-jarvis-text-primary">{t?.users||0}</p>
          <p className="text-[10px] text-jarvis-text-muted">{t?.active} active · {t?.idle} idle</p>
          <p className="text-[10px] text-jarvis-text-muted mt-0.5">Capacity: ~{tr?.maxRecommendedInstances || "?"} max</p>
        </div>
        <div className="glass-strong p-4 rounded-2xl">
          <div className="flex items-center gap-1.5 mb-2"><DollarSign className="w-3.5 h-3.5 text-amber-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">Cost</span></div>
          <p className="text-xl font-bold text-jarvis-text-primary">${t?.monthCost||0}</p>
          <p className="text-[10px] text-jarvis-text-muted">this month</p>
          <p className="text-[10px] text-jarvis-text-muted mt-0.5">~${tr?.avgDailyCost||0}/day avg</p>
        </div>
        <div className="glass-strong p-4 rounded-2xl">
          <div className="flex items-center gap-1.5 mb-2"><TrendingUp className="w-3.5 h-3.5 text-emerald-400" /><span className="text-[10px] text-jarvis-text-muted uppercase">7-Day</span></div>
          <p className="text-xl font-bold text-jarvis-text-primary">{tr?.weekMessages||0}</p>
          <p className="text-[10px] text-jarvis-text-muted">{tr?.avgDailyMessages||0} msgs/day</p>
          <p className="text-[10px] text-jarvis-text-muted mt-0.5">{tr?.weekNewUsers||0} new users</p>
        </div>
      </div>

      {/* Projections bar */}
      {tr && (
        <div className="glass-strong p-4 rounded-2xl flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-jarvis-text-muted" /><span className="text-xs text-jarvis-text-muted">Projections:</span></div>
          <div className="text-xs"><span className="text-jarvis-text-muted">Disk fills in </span><span className={`font-semibold ${tr.daysUntilDiskFull < 60 ? "text-amber-400" : "text-emerald-400"}`}>{tr.daysUntilDiskFull > 9999 ? "∞" : tr.daysUntilDiskFull + " days"}</span></div>
          <div className="text-xs"><span className="text-jarvis-text-muted">DB growth </span><span className="text-jarvis-text-primary font-semibold">{fmtB(tr.dbGrowthPerDay)}/day</span></div>
          <div className="text-xs"><span className="text-jarvis-text-muted">DB size </span><span className="text-jarvis-text-primary font-semibold">{fmtB(t?.dbSize||0)}</span></div>
          <div className="text-xs"><span className="text-jarvis-text-muted">Agent disk </span><span className="text-jarvis-text-primary font-semibold">{fmtB(t?.openclawDisk||0)}</span></div>
          <div className="text-xs"><span className="text-jarvis-text-muted">Uptime </span><span className="text-jarvis-text-primary font-semibold">{fmtUp(sys?.uptime||0)}</span></div>
        </div>
      )}

      {/* Containers */}
      <div className="glass-strong p-5 rounded-2xl">
        <h2 className="text-sm font-semibold text-jarvis-text-primary mb-3 flex items-center gap-2"><Server className="w-4 h-4 text-blue-400" /> Containers</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {(sys?.containers||[]).map((c: any) => {
            const up = (c.status||"").includes("Up");
            return (
              <div key={c.name} className="bg-white/[0.03] rounded-xl p-3 border border-white/[0.04]">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${up?"bg-emerald-400":"bg-red-400"}`} />
                  <span className="text-xs font-medium text-jarvis-text-primary truncate">{c.name.replace("jarvis-","")}</span>
                </div>
                <div className="space-y-1 text-[10px] text-jarvis-text-muted">
                  <div className="flex justify-between"><span>CPU</span><span className="font-mono text-jarvis-text-secondary">{c.cpu}</span></div>
                  <div className="flex justify-between"><span>Memory</span><span className="font-mono text-jarvis-text-secondary">{c.mem?.split("/")[0]?.trim()}</span></div>
                  <div className="flex justify-between"><span>Net I/O</span><span className="font-mono text-jarvis-text-secondary">{c.net}</span></div>
                </div>
                <div className="flex gap-1 mt-2">
                  <button onClick={()=>execSystemAction("logs",c.name)} className="text-[9px] px-2 py-0.5 rounded bg-white/[0.06] text-jarvis-text-muted hover:bg-white/[0.1]">Logs</button>
                  <button onClick={()=>execSystemAction("restart",c.name)} className="text-[9px] px-2 py-0.5 rounded bg-white/[0.06] text-jarvis-text-muted hover:bg-white/[0.1]">Restart</button>
                </div>
              </div>
            );
          })}
        </div>
        {logTarget && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2"><span className="text-xs text-jarvis-text-primary font-medium">{logTarget} logs</span><button onClick={()=>setLogTarget(null)} className="text-[10px] text-jarvis-text-muted hover:text-jarvis-text-primary">Close</button></div>
            <pre className="text-[10px] bg-black/50 rounded-xl p-3 max-h-40 overflow-auto font-mono text-jarvis-text-secondary whitespace-pre-wrap">{logContent}</pre>
          </div>
        )}
      </div>

      {/* Instance Resource Table */}
      <div className="glass-strong p-5 rounded-2xl">
        <h2 className="text-sm font-semibold text-jarvis-text-primary mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-jarvis-accent" /> Instance Resources</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Instance</th>
                <th className="text-left px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Status</th>
                <th className="text-right px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Storage</th>
                <th className="text-right px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Tokens</th>
                <th className="text-right px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Messages</th>
                <th className="text-right px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Cost</th>
                <th className="text-center px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">% Tokens</th>
                <th className="text-center px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">% Storage</th>
                <th className="px-3 py-2 text-[10px] font-medium text-jarvis-text-muted uppercase">Last</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {instances.map((i: any) => (
                <Fragment key={i.id}>
                  <tr className="border-b border-white/[0.04] hover:bg-white/[0.02] cursor-pointer transition-all" onClick={()=>setExpandedId(expandedId===i.id?null:i.id)}>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-jarvis-accent/15 border border-jarvis-accent/20 flex items-center justify-center"><span className="text-[10px] font-bold text-jarvis-accent">{(i.agentName||"J")[0]}</span></div>
                        <div><p className="text-xs font-medium text-jarvis-text-primary">{i.agentName}</p><p className="text-[10px] text-jarvis-text-muted truncate max-w-[120px]">{i.email}</p></div>
                      </div>
                    </td>
                    <td className="px-3 py-3"><span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${i.status==="active"?"bg-emerald-500/15 text-emerald-400 border-emerald-500/20":i.status==="idle"?"bg-amber-500/10 text-amber-400 border-amber-500/15":"bg-red-500/10 text-red-400 border-red-500/15"}`}>{i.status}</span></td>
                    <td className="px-3 py-3 text-right"><span className="text-xs font-mono text-jarvis-text-primary">{fmtB(i.dbStorage)}</span></td>
                    <td className="px-3 py-3 text-right"><span className="text-xs font-mono text-jarvis-text-primary">{i.totalTokens.toLocaleString()}</span></td>
                    <td className="px-3 py-3 text-right"><span className="text-xs font-mono text-jarvis-text-primary">{i.totalMessages}</span></td>
                    <td className="px-3 py-3 text-right"><span className="text-xs font-mono text-jarvis-text-primary">${i.allTimeCost}</span></td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className="w-12 h-1.5 bg-white/[0.06] rounded-full overflow-hidden"><div className={`h-full rounded-full ${i.shareOfTokens>60?"bg-red-400":i.shareOfTokens>30?"bg-amber-400":"bg-blue-400"}`} style={{width:`${Math.max(i.shareOfTokens,2)}%`}} /></div>
                        <span className="text-[10px] text-jarvis-text-muted w-8">{i.shareOfTokens}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className="w-12 h-1.5 bg-white/[0.06] rounded-full overflow-hidden"><div className={`h-full rounded-full ${i.shareOfStorage>60?"bg-red-400":i.shareOfStorage>30?"bg-amber-400":"bg-purple-400"}`} style={{width:`${Math.max(i.shareOfStorage,2)}%`}} /></div>
                        <span className="text-[10px] text-jarvis-text-muted w-8">{i.shareOfStorage}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3"><span className="text-[10px] text-jarvis-text-muted">{timeAgo(i.lastActive)}</span></td>
                    <td className="px-3 py-3">{expandedId===i.id?<ChevronUp className="w-3.5 h-3.5 text-jarvis-text-muted"/>:<ChevronDown className="w-3.5 h-3.5 text-jarvis-text-muted"/>}</td>
                  </tr>
                  {expandedId===i.id && (
                    <tr key={i.id+"exp"}><td colSpan={10} className="px-3 pb-4 pt-2">
                      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-3">
                        <div className="bg-white/[0.03] rounded-lg p-2.5"><p className="text-[10px] text-jarvis-text-muted uppercase mb-1">Agent</p><p className="text-xs text-jarvis-text-primary">{i.agentName}</p><p className="text-[10px] text-jarvis-text-muted">{i.personality} · {i.useCase}</p></div>
                        <div className="bg-white/[0.03] rounded-lg p-2.5"><p className="text-[10px] text-jarvis-text-muted uppercase mb-1">This Month</p><p className="text-xs text-jarvis-text-primary">{i.monthMessages} msgs · {i.monthTokens.toLocaleString()} tok</p><p className="text-[10px] text-jarvis-text-muted">${i.monthCost} cost</p></div>
                        <div className="bg-white/[0.03] rounded-lg p-2.5"><p className="text-[10px] text-jarvis-text-muted uppercase mb-1">Storage Detail</p><p className="text-xs text-jarvis-text-primary">{fmtB(i.contentBytes)} content</p><p className="text-[10px] text-jarvis-text-muted">{fmtB(i.dbStorage)} total (w/ overhead)</p></div>
                        <div className="bg-white/[0.03] rounded-lg p-2.5"><p className="text-[10px] text-jarvis-text-muted uppercase mb-1">Resources</p><p className="text-xs text-jarvis-text-primary">{i.apiKeys} API keys · {i.totalConversations} convos</p><p className="text-[10px] text-jarvis-text-muted">Limit: {i.tokensLimit>0?i.tokensLimit.toLocaleString()+" tok":"∞"}</p></div>
                        <div className="bg-white/[0.03] rounded-lg p-2.5"><p className="text-[10px] text-jarvis-text-muted uppercase mb-1">Timeline</p><p className="text-xs text-jarvis-text-primary">Deployed {new Date(i.deployedAt).toLocaleDateString()}</p><p className="text-[10px] text-jarvis-text-muted">Tier: {i.tier}</p></div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {i.status!=="suspended"?(
                          <button onClick={()=>execInstanceAction("suspend",i.id)} className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 text-[10px] font-medium border border-amber-500/15 flex items-center gap-1"><Pause className="w-3 h-3"/>Suspend</button>
                        ):(
                          <button onClick={()=>execInstanceAction("unsuspend",i.id)} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-medium border border-emerald-500/15 flex items-center gap-1"><Activity className="w-3 h-3"/>Unsuspend</button>
                        )}
                        <button onClick={()=>execInstanceAction("resetUsage",i.id)} className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-jarvis-text-muted text-[10px] border border-white/[0.06] flex items-center gap-1"><RotateCcw className="w-3 h-3"/>Reset</button>
                        <select onChange={e=>{if(e.target.value)execInstanceAction("changeTier",i.id,{tier:e.target.value});e.target.value="";}} className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-jarvis-text-muted text-[10px] border border-white/[0.06]"><option value="">Tier...</option><option value="FREE">Free</option><option value="PRO">Pro</option><option value="TEAM">Team</option></select>
                        <button onClick={()=>{if(confirm("Delete user "+i.email+"?"))execInstanceAction("delete",i.id)}} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 text-[10px] border border-red-500/15 flex items-center gap-1 ml-auto"><Trash2 className="w-3 h-3"/>Delete</button>
                      </div>
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
