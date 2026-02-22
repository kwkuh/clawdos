'use client';
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, Cpu, BarChart3, Settings, Boxes,
  ArrowLeft, MessageSquare, CreditCard, Bot, Server, Activity,
  Bell, Database, Globe, Palette, Zap,
  Send, ChevronDown, ChevronRight, HardDrive, Terminal, TrendingUp, DollarSign, UserCog,
  Webhook, Radio, Cable, Code, Wand2, Shield, Lock
} from "lucide-react";
import { LobsterIcon } from "@/components/icons/lobster-icons";

type NavSection = { title: string; items: NavItem[]; };
type NavItem = { href: string; label: string; icon: any; badge?: string; badgeType?: string; };

const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Command Center", icon: LayoutDashboard },
      { href: "/admin/master-claw", label: "Master Claw", icon: Bot, badge: "AI", badgeType: "red" },
      { href: "/admin/activity", label: "Live Activity", icon: Activity, badge: "Live", badgeType: "green" },
      { href: "/admin/alerts", label: "Alerts & Events", icon: Bell },
    ],
  },
  {
    title: "Users & Agents",
    items: [
      { href: "/admin/users", label: "User Management", icon: Users },
      { href: "/admin/claws", label: "Claw Monitor", icon: Shield, badge: "1:1", badgeType: "amber" },
      { href: "/admin/instances", label: "Agent Instances", icon: Bot },
      { href: "/admin/conversations", label: "Conversations", icon: MessageSquare },
      { href: "/admin/sessions", label: "Active Sessions", icon: Radio, badge: "Live", badgeType: "green" },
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
    title: "Revenue",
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
      { href: "/admin/channels/telegram", label: "Telegram", icon: Send },
      { href: "/admin/channels/api", label: "API Access", icon: Webhook, badge: "Soon", badgeType: "gray" },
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
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Platform", icon: Settings },
      { href: "/admin/security", label: "Security", icon: Lock },
      { href: "/admin/appearance", label: "Branding", icon: Palette },
      { href: "/admin/integrations", label: "Integrations", icon: Zap },
    ],
  },
  {
    title: "Team",
    items: [
      { href: "/admin/admins", label: "Admin Management", icon: UserCog, badge: "Super", badgeType: "red" },
    ],
  },
];

const badgeStyles: Record<string, string> = {
  green: "admin-badge-green",
  red: "admin-badge-red",
  amber: "admin-badge-amber",
  blue: "admin-badge-blue",
  gray: "admin-badge-gray",
};

export default function AdminSidebar({ adminRole }: { adminRole?: string }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState({ users: 0, agents: 0, today: 0 });

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.ok ? r.json() : null).then(d => {
      if (d) setStats({ users: d.totalUsers || 0, agents: d.totalUsers || 0, today: d.todayMessages || 0 });
    }).catch(() => {});
  }, []);

  const toggle = (t: string) => setCollapsed(p => ({ ...p, [t]: !p[t] }));

  return (
    <aside className="admin-sidebar w-[260px] flex-shrink-0 flex flex-col h-full overflow-hidden">
      {/* Header — LobsterIcon brand mark (same as landing page nav) */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <LobsterIcon size={26} className="flex-shrink-0" style={{ color: "var(--admin-accent)" }} />
          <div>
            <h1 className="text-[15px] font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>Jarvis.md</h1>
            <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>Admin Console</p>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="mx-4 mb-3 px-3 py-2 rounded-xl flex items-center justify-between" style={{ background: "var(--admin-bg-secondary)" }}>
        <div className="text-center flex-1">
          <div className="text-[15px] font-bold" style={{ color: "var(--admin-text)" }}>{stats.users}</div>
          <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>Users</div>
        </div>
        <div className="w-px h-6" style={{ background: "var(--admin-border)" }} />
        <div className="text-center flex-1">
          <div className="text-[15px] font-bold" style={{ color: "var(--admin-text)" }}>{stats.agents}</div>
          <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>Agents</div>
        </div>
        <div className="w-px h-6" style={{ background: "var(--admin-border)" }} />
        <div className="text-center flex-1">
          <div className="text-[15px] font-bold" style={{ color: "var(--admin-text)" }}>{stats.today}</div>
          <div className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>Today</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {navSections.filter(s => s.title !== "Team" || adminRole === "super_admin").map(section => {
          const isCollapsed = collapsed[section.title];
          return (
            <div key={section.title} className="mb-1">
              <button
                onClick={() => toggle(section.title)}
                className="admin-sidebar-section w-full flex items-center justify-between hover:opacity-70 transition-opacity"
              >
                <span>{section.title}</span>
                {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {!isCollapsed && (
                <div className="space-y-0.5 mt-0.5">
                  {section.items.map(item => {
                    const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href}>
                        <div className={`admin-sidebar-item ${active ? "active" : ""}`}>
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span className={`admin-badge ${badgeStyles[item.badgeType || "gray"]}`}>
                              {item.badgeType === "green" && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                              {item.badge}
                            </span>
                          )}
                        </div>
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
      <div className="px-4 py-3" style={{ borderTop: "1px solid var(--admin-border)" }}>
        <Link href="/chat">
          <div className="admin-sidebar-item">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </div>
        </Link>
        <div className="flex items-center gap-2 px-3 mt-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--admin-green)" }} />
          <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>All systems operational</span>
        </div>
      </div>
    </aside>
  );
}
