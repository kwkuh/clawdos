'use client';

import { cn } from "@/lib/utils";
import { MessageSquare, Puzzle, Link2, BarChart3, History, Settings as SettingsIcon, Plus, PanelLeftClose, PanelLeft, Trash2, Edit3, Check, X, LogOut, Shield, ChevronRight, Zap, Brain, Clock, Gift } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LobsterIcon } from "@/components/icons/lobster-icons";

interface Conversation { id: string; title: string; updatedAt: string; pinned?: boolean; }
interface SidebarProps {
  conversations: Conversation[];
  activeId?: string;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete?: (id: string) => void;
  onRename?: (id: string, title: string) => void;
}

function CreditPill() {
  const [credit, setCredit] = useState<{ balance: number; plan: string; trialUsed: number; trialLimit: number } | null>(null);
  useEffect(() => {
    const f = async () => { try { const r = await fetch("/api/credits"); if (r.ok) setCredit(await r.json()); } catch (_e) {} };
    f(); const i = setInterval(f, 30000); return () => clearInterval(i);
  }, []);
  if (!credit) return null;
  const isTrial = credit.plan === "trial";
  const pct = isTrial ? Math.min(100, (credit.trialUsed / credit.trialLimit) * 100) : 0;
  return (
    <div className="mx-3 mb-2">
      <div className={cn("flex items-center gap-2 px-2.5 py-2 rounded-lg", isTrial ? "bg-[#E23D28]/5 border border-[#E23D28]/15" : "bg-white/[0.02] border border-white/[0.06]")}>
        <Zap className={cn("w-3 h-3 flex-shrink-0", isTrial ? "text-[#E23D28]" : "text-white/30")} />
        {isTrial ? (
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-white/40">Trial</span>
              <span className="text-white/60 tabular-nums">{credit.trialUsed}/{credit.trialLimit}</span>
            </div>
            <div className="mt-1 h-[3px] bg-white/[0.06] rounded-full overflow-hidden">
              <div className="h-full bg-[#E23D28] rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-between min-w-0">
            <span className="text-[10px] text-white/40">Credits</span>
            <span className="text-[10px] font-medium text-white/60 tabular-nums">${credit.balance.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const navItems = [
  { id: "chat", href: "/chat", icon: MessageSquare, label: "Chat" },
  { id: "skills", href: "/skills", icon: Puzzle, label: "Skills" },
  { id: "connections", href: "/connections", icon: Link2, label: "Connections" },
  { id: "usage", href: "/usage", icon: BarChart3, label: "Usage" },
  { id: "history", href: "/history", icon: History, label: "History" },
  { id: "memory", href: "/memory", icon: Brain, label: "Memory" },
  { id: "schedules", href: "/schedules", icon: Clock, label: "Schedules" },
  { id: "referral", href: "/referral", icon: Gift, label: "Referral" },
  { id: "settings", href: "/settings", icon: SettingsIcon, label: "Settings" },
];

export function Sidebar({ conversations, activeId, isOpen, onToggle, onSelect, onNew, onDelete, onRename }: SidebarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const editRef = useRef<HTMLInputElement>(null);
  const [showChats, setShowChats] = useState(true);

  useEffect(() => { if (editingId && editRef.current) editRef.current.focus(); }, [editingId]);

  const confirmRename = () => {
    if (editingId && editTitle.trim() && onRename) onRename(editingId, editTitle.trim());
    setEditingId(null);
  };

  const isAdmin = Boolean(process.env.NEXT_PUBLIC_ADMIN_EMAIL && session?.user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL);
  const activeNav = navItems.find(n => pathname.startsWith(n.href))?.id || "chat";

  // Collapsed sidebar  -  icon only
  if (!isOpen) {
    return (
      <div className="w-[52px] flex-shrink-0 border-r border-white/[0.04] bg-[#0A0A0F] flex flex-col items-center py-4 gap-1">
        <button onClick={onToggle} className="p-2 rounded-lg hover:bg-white/[0.04] text-white/30 mb-4 transition-colors">
          <PanelLeft className="w-4 h-4" />
        </button>
        {navItems.map(n => (
          <Link key={n.id} href={n.href}
            className={cn("p-2.5 rounded-lg transition-all",
              activeNav === n.id ? "bg-white/[0.06] text-white" : "text-white/25 hover:text-white/50 hover:bg-white/[0.03]"
            )}>
            <n.icon className="w-4 h-4" />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[240px] flex-shrink-0 border-r border-white/[0.04] bg-[#0A0A0F] flex flex-col">
      {/* Header  -  LobsterIcon brand mark */}
      <div className="px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <LobsterIcon size={22} className="text-[#E23D28] transition-transform duration-700 group-hover:rotate-12" />
          <div className="flex items-baseline gap-1.5">
            <span className="font-semibold text-sm text-white/90 tracking-tight">ClawdOS<span className="text-[#E23D28]">.md</span></span>
            <span className="text-[9px] text-white/20 uppercase tracking-widest">beta</span>
          </div>
        </Link>
        <button onClick={onToggle} className="p-1.5 rounded-md hover:bg-white/[0.04] text-white/20 transition-colors">
          <PanelLeftClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* New Chat button */}
      <div className="px-3 mb-1">
        <button onClick={onNew} className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-white/[0.1] text-white/60 hover:text-white/80 text-xs font-medium transition-all">
          <Plus className="w-3.5 h-3.5" /> New conversation
        </button>
      </div>

      {/* Navigation */}
      <div className="px-2 py-2 space-y-0.5">
        {navItems.map(n => (
          <Link key={n.id} href={n.href}
            className={cn("flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-all",
              activeNav === n.id
                ? "bg-white/[0.06] text-white/90 font-medium"
                : "text-white/35 hover:text-white/60 hover:bg-white/[0.03]"
            )}>
            <n.icon className="w-3.5 h-3.5" />
            {n.label}
          </Link>
        ))}
        {isAdmin && (
          <Link href="/admin" className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] text-white/35 hover:text-white/60 hover:bg-white/[0.03] transition-all">
            <Shield className="w-3.5 h-3.5" /> Admin
          </Link>
        )}
      </div>

      {/* Conversations */}
      {activeNav === "chat" && (
        <>
          <div className="px-3 mt-3 mb-1 flex items-center justify-between">
            <button onClick={() => setShowChats(!showChats)} className="text-[10px] text-white/20 uppercase tracking-wider flex items-center gap-1 hover:text-white/30 transition-colors">
              <ChevronRight className={cn("w-2.5 h-2.5 transition-transform", showChats && "rotate-90")} /> Recent
            </button>
          </div>
          {showChats && (
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5 pb-2 scrollbar-thin">
              {conversations.length === 0 ? (
                <p className="text-[11px] text-white/15 text-center py-6">No conversations yet</p>
              ) : conversations.slice(0, 30).map(conv => (
                <div key={conv.id}
                  onMouseEnter={() => setHoveredId(conv.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn("group flex items-center gap-1.5 px-2.5 py-1.5 rounded-md cursor-pointer transition-all text-[12px]",
                    activeId === conv.id ? "bg-white/[0.06] text-white/80" : "text-white/30 hover:bg-white/[0.03] hover:text-white/50"
                  )}>
                  {editingId === conv.id ? (
                    <div className="flex-1 flex items-center gap-1">
                      <input ref={editRef} value={editTitle} onChange={e => setEditTitle(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") confirmRename(); if (e.key === "Escape") setEditingId(null); }}
                        className="flex-1 bg-white/[0.06] px-2 py-0.5 rounded text-[11px] focus:outline-none text-white/80" />
                      <button onClick={confirmRename} className="p-0.5"><Check className="w-2.5 h-2.5 text-emerald-400" /></button>
                      <button onClick={() => setEditingId(null)} className="p-0.5"><X className="w-2.5 h-2.5 text-white/30" /></button>
                    </div>
                  ) : (
                    <>
                      <span onClick={() => onSelect(conv.id)} className="flex-1 truncate">{conv.title}</span>
                      {hoveredId === conv.id && (
                        <div className="flex items-center gap-0.5">
                          {onRename && <button onClick={e => { e.stopPropagation(); setEditingId(conv.id); setEditTitle(conv.title); }} className="p-0.5 hover:bg-white/[0.06] rounded"><Edit3 className="w-2.5 h-2.5" /></button>}
                          {onDelete && <button onClick={e => { e.stopPropagation(); onDelete(conv.id); }} className="p-0.5 hover:bg-red-500/10 rounded"><Trash2 className="w-2.5 h-2.5 text-red-400" /></button>}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!showChats || activeNav !== "chat" ? <div className="flex-1" /> : null}

      {/* Bottom  -  Credits + Sign out */}
      <div className="border-t border-white/[0.04] pt-2 pb-3">
        <CreditPill />
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="mx-3 w-[calc(100%-1.5rem)] flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] text-white/20 hover:text-red-400/70 hover:bg-red-500/5 transition-all">
          <LogOut className="w-3 h-3" /> Sign out
        </button>
      </div>
    </div>
  );
}
