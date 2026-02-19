
"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Shield, LayoutDashboard, Users, Cpu, BarChart3, Settings, Boxes,
  ArrowLeft, MessageSquare, CreditCard, Bot, Server, Activity,
  Bell, FileText, Database, Lock, Globe, Palette, Zap,
  Send, Key, ChevronDown, ChevronRight, Plug, BookOpen,
  ShieldCheck, HardDrive, Terminal, TrendingUp, DollarSign,
  UserCog, Webhook, Radio, Crown, Gauge, BarChart, Layers,
  MonitorSpeaker, AlertTriangle, Code, Wand2, Cable
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavSection = {
  title: string;
  items: NavItem[];
};
type NavItem = {
  href: string;
  label: string;
  icon: any;
  badge?: string;
  badgeColor?: string;
  children?: { href: string; label: string; icon: any }[];
};

const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Command Center", icon: LayoutDashboard },
      { href: "/admin/activity", label: "Live Activity", icon: Activity, badge: "Live", badgeColor: "bg-emerald-500" },
      { href: "/admin/alerts", label: "Alerts & Events", icon: Bell },
    ],
  },
  {
    title: "Users & Agents",
    items: [
      { href: "/admin/users", label: "User Management", icon: Users },
      { href: "/admin/instances", label: "Agent Instances", icon: Bot },
      { href: "/admin/conversations", label: "Conversations", icon: MessageSquare },
      { href: "/admin/sessions", label: "Active Sessions", icon: Radio, badge: "Live", badgeColor: "bg-emerald-500" },
    ],
  },
  {
    title: "AI & Models",
    items: [
      { href: "/admin/models", label: "Models & Routing", icon: Boxes },
      { href: "/admin/providers", label: "LLM Providers", icon: Cable },
      { href: "/admin/prompts", label: "System Prompts", icon: Wand2 },
      { href: "/admin/skills", label: "Agent Skills", icon: Code },
    ],
  },
  {
    title: "Revenue & Billing",
    items: [
      { href: "/admin/billing", label: "Billing & Plans", icon: CreditCard },
      { href: "/admin/credits", label: "Credit Ledger", icon: DollarSign },
      { href: "/admin/analytics", label: "Revenue Analytics", icon: TrendingUp },
    ],
  },
  {
    title: "Channels",
    items: [
      { href: "/admin/channels/web", label: "Web Chat", icon: Globe },
      { href: "/admin/channels/telegram", label: "Telegram Bot", icon: Send },
      { href: "/admin/channels/api", label: "API Access", icon: Webhook, badge: "Soon", badgeColor: "bg-white/10" },
    ],
  },
  {
    title: "Infrastructure",
    items: [
      { href: "/admin/system", label: "System Health", icon: Cpu },
      { href: "/admin/containers", label: "Containers", icon: Server },
      { href: "/admin/database", label: "Database", icon: Database },
      { href: "/admin/logs", label: "System Logs", icon: Terminal },
      { href: "/admin/backups", label: "Backups", icon: HardDrive },
    ],
  },
  {
    title: "Configuration",
    items: [
      { href: "/admin/settings", label: "Platform Settings", icon: Settings },
      { href: "/admin/security", label: "Security", icon: Lock },
      { href: "/admin/appearance", label: "Branding & Theme", icon: Palette },
      { href: "/admin/integrations", label: "Integrations", icon: Plug },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.json()).then(d => setStats(d)).catch(() => {});
  }, []);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const toggleSection = (title: string) => {
    setCollapsed(c => ({ ...c, [title]: !c[title] }));
  };

  // Find which section has active item and auto-expand it
  const activeSectionTitle = navSections.find(s => s.items.some(i => isActive(i.href)))?.title;

  return (
    <aside className="w-64 h-screen flex flex-col bg-[#070909] border-r border-white/[0.06] sticky top-0 overflow-hidden">
      {/* Header — Premium branding */}
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-jarvis-accent to-jarvis-accent/60 flex items-center justify-center shadow-lg shadow-jarvis-accent/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-jarvis-text-primary tracking-tight">Jarvis.md</p>
            <p className="text-[10px] text-jarvis-text-muted font-medium uppercase tracking-wider">Super Admin</p>
          </div>
        </div>

        {/* Quick Stats Mini Bar */}
        {stats && (
          <div className="mt-3 grid grid-cols-3 gap-1">
            {[
              { label: "Users", value: stats.userCount || stats.users || 0, color: "text-blue-400" },
              { label: "Agents", value: stats.instanceCount || stats.instances || stats.userCount || 0, color: "text-purple-400" },
              { label: "Today", value: stats.messagesToday || 0, color: "text-emerald-400" },
            ].map(s => (
              <div key={s.label} className="text-center py-1.5 px-1 rounded-lg bg-white/[0.02]">
                <div className={cn("text-xs font-bold", s.color)}>{s.value}</div>
                <div className="text-[8px] text-jarvis-text-muted uppercase">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-2.5 space-y-0.5 scrollbar-thin">
        {navSections.map(section => {
          const isSectionCollapsed = collapsed[section.title] ?? false;
          const hasActiveItem = section.items.some(i => isActive(i.href));

          return (
            <div key={section.title}>
              {/* Section Header */}
              <button
                onClick={() => toggleSection(section.title)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 mt-2 first:mt-0 group"
              >
                <span className={cn(
                  "text-[9px] font-bold uppercase tracking-[0.12em] transition-colors",
                  hasActiveItem ? "text-jarvis-accent/70" : "text-jarvis-text-muted/50 group-hover:text-jarvis-text-muted/80"
                )}>
                  {section.title}
                </span>
                {isSectionCollapsed ?
                  <ChevronRight className="w-3 h-3 text-jarvis-text-muted/30" /> :
                  <ChevronDown className="w-3 h-3 text-jarvis-text-muted/30" />
                }
              </button>

              {/* Section Items */}
              {!isSectionCollapsed && (
                <div className="space-y-0.5">
                  {section.items.map(item => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-all relative group",
                          active
                            ? "bg-jarvis-accent/[0.08] text-jarvis-accent shadow-sm shadow-jarvis-accent/5"
                            : "text-jarvis-text-secondary/80 hover:text-jarvis-text-primary hover:bg-white/[0.03]"
                        )}
                      >
                        {/* Active indicator bar */}
                        {active && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-jarvis-accent" />
                        )}
                        <item.icon className={cn("w-[15px] h-[15px] flex-shrink-0", active ? "text-jarvis-accent" : "text-jarvis-text-muted/60 group-hover:text-jarvis-text-muted")} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <span className={cn(
                            "text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full tracking-wider",
                            item.badgeColor || "bg-white/[0.06]",
                            item.badge === "Live" ? "text-emerald-300 animate-pulse" : "text-jarvis-text-muted/60"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-2.5 py-3 border-t border-white/[0.06] space-y-1">
        {/* System Status */}
        <div className="flex items-center gap-2 px-3 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-jarvis-text-muted">All systems operational</span>
        </div>

        <Link href="/chat" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] text-jarvis-text-muted/60 hover:text-jarvis-text-primary hover:bg-white/[0.03] transition-all font-medium">
          <ArrowLeft className="w-[15px] h-[15px]" />
          Back to Chat
        </Link>
      </div>
    </aside>
  );
}

