"use client";

import { cn } from "@/lib/utils";
import { MessageSquare, Puzzle, Link2, Clock, BarChart3, History, Settings as SettingsIcon, Gift, Plus, Search, Shell, PanelLeftClose, PanelLeft, Trash2, Edit3, Check, X, LogOut, Shield, Lightbulb, ChevronRight, Zap } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

const navItems = [
  { id: "chat", href: "/chat", icon: MessageSquare, label: "Chat" },
  { id: "skills", href: "/skills", icon: Puzzle, label: "Skills" },
  { id: "connections", href: "/connections", icon: Link2, label: "Connections" },
  { id: "usage", href: "/usage", icon: BarChart3, label: "Usage" },
  { id: "history", href: "/history", icon: History, label: "History" },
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

  const isAdmin = session?.user?.email === "kuhlaksana@gmail.com";
  const activeNav = navItems.find(n => pathname.startsWith(n.href))?.id || "chat";

  if (!isOpen) {
    return (
      <div className="w-[52px] flex-shrink-0 border-r border-white/[0.06] bg-jarvis-bg flex flex-col items-center py-4 gap-1">
        <button onClick={onToggle} className="p-2 rounded-lg hover:bg-white/[0.06] text-jarvis-text-muted mb-3"><PanelLeft className="w-4 h-4" /></button>
        {navItems.map(n => (
          <Link key={n.id} href={n.href} className={cn("p-2.5 rounded-lg transition-all", activeNav === n.id ? "bg-white/[0.08] text-jarvis-text-primary" : "text-jarvis-text-muted hover:text-jarvis-text-secondary hover:bg-white/[0.04]")}>
            <n.icon className="w-4 h-4" />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[260px] flex-shrink-0 border-r border-white/[0.06] bg-jarvis-bg flex flex-col">
      {/* Brand + Toggle */}
      <div className="px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <Shell className="w-3.5 h-3.5 text-jarvis-accent" />
          </div>
          <div>
            <span className="font-semibold text-sm text-jarvis-text-primary tracking-tight">Jarvis<span className="text-jarvis-accent">.md</span></span>
            <span className="text-micro text-jarvis-text-muted ml-1.5 bg-white/[0.06] px-1.5 py-0.5 rounded">Beta</span>
          </div>
        </Link>
        <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-jarvis-text-muted">
          <PanelLeftClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Nav items */}
      <div className="px-2 space-y-0.5">
        {navItems.map(n => (
          <Link key={n.id} href={n.href}
            className={cn("flex items-center gap-2.5 px-3 py-2 rounded-lg text-body-sm transition-all",
              activeNav === n.id ? "bg-white/[0.08] text-jarvis-text-primary font-medium" : "text-jarvis-text-secondary hover:text-jarvis-text-primary hover:bg-white/[0.04]"
            )}>
            <n.icon className="w-4 h-4" />
            {n.label}
          </Link>
        ))}
        {isAdmin && (
          <Link href="/admin" className={cn("flex items-center gap-2.5 px-3 py-2 rounded-lg text-body-sm transition-all text-jarvis-text-secondary hover:text-jarvis-text-primary hover:bg-white/[0.04]")}>
            <Shield className="w-4 h-4" /> Admin
          </Link>
        )}
      </div>

      {/* Chat conversations */}
      {activeNav === "chat" && (
        <>
          <div className="px-3 mt-4 mb-1 flex items-center justify-between">
            <button onClick={() => setShowChats(!showChats)} className="text-micro text-jarvis-text-muted uppercase tracking-wider flex items-center gap-1">
              <ChevronRight className={cn("w-3 h-3 transition-transform", showChats && "rotate-90")} /> Recent
            </button>
            <button onClick={onNew} className="p-1 rounded-md hover:bg-white/[0.06] text-jarvis-text-muted"><Plus className="w-3.5 h-3.5" /></button>
          </div>
          {showChats && (
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5 pb-2">
              {conversations.length === 0 ? (
                <p className="text-micro text-jarvis-text-muted text-center py-6">No conversations yet</p>
              ) : conversations.slice(0, 20).map(conv => (
                <div key={conv.id}
                  onMouseEnter={() => setHoveredId(conv.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn("group flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer transition-all text-body-sm",
                    activeId === conv.id ? "bg-white/[0.08] text-jarvis-text-primary" : "text-jarvis-text-secondary hover:bg-white/[0.04]"
                  )}>
                  {editingId === conv.id ? (
                    <div className="flex-1 flex items-center gap-1">
                      <input ref={editRef} value={editTitle} onChange={e => setEditTitle(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") confirmRename(); if (e.key === "Escape") setEditingId(null); }}
                        className="flex-1 bg-white/[0.06] px-2 py-0.5 rounded text-micro focus:outline-none" />
                      <button onClick={confirmRename} className="p-0.5"><Check className="w-3 h-3 text-emerald-400" /></button>
                      <button onClick={() => setEditingId(null)} className="p-0.5"><X className="w-3 h-3 text-jarvis-text-muted" /></button>
                    </div>
                  ) : (
                    <>
                      <span onClick={() => onSelect(conv.id)} className="flex-1 truncate text-micro">{conv.title}</span>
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

      {/* Bottom section — Ampere-style */}
      <div className="p-3 border-t border-white/[0.06] space-y-2">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="text-micro text-jarvis-text-muted">Tip: Ask your agent to configure skills</span>
        </div>

        <div className="px-2">
          <div className="text-micro text-jarvis-text-muted uppercase tracking-wider mb-1">Credits</div>
          <div className="text-lg font-bold text-jarvis-text-primary">$9.62</div>
        </div>

        <button className="w-full py-2 rounded-lg bg-white text-black text-body-sm font-medium hover:bg-white/90 transition-all">
          Top Up
        </button>

        <button onClick={() => signOut({ callbackUrl: "/login" })} className="w-full flex items-center justify-center gap-2 py-1.5 rounded-lg text-micro text-jarvis-text-muted hover:text-red-400 hover:bg-red-500/5 transition-all">
          <LogOut className="w-3 h-3" /> Sign out
        </button>
      </div>
    </div>
  );
}
