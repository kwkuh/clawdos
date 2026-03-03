'use client';
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard, Users, BarChart3, Settings, Boxes,
  ArrowLeft, MessageSquare, CreditCard, Bot, Server, Activity,
  Bell, Database, Globe, Palette, Zap,
  Send, ChevronDown, ChevronRight, HardDrive, Terminal, TrendingUp, DollarSign, UserCog,
  Webhook, Radio, Cable, Code, Wand2, Shield, Lock,
  Megaphone, Mail, ListOrdered, Search, Download
} from "lucide-react";
import { LobsterIcon } from "@/components/icons/lobster-icons";

type NavSection = { title: string; items: NavItem[]; };
type NavItem = { href: string; label: string; icon: any; badge?: string; badgeType?: string; };

interface AdminSidebarProps {
  adminRole?: "super_admin" | "admin" | null;
}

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
    title: "CRM & Growth",
    items: [
      { href: "/admin/emails", label: "Email Broadcast", icon: Mail },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
      { href: "/admin/waitlist", label: "Waitlist", icon: ListOrdered },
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
      { href: "/admin/system", label: "System Health", icon: Server },
      { href: "/admin/containers", label: "Containers", icon: HardDrive },
      { href: "/admin/database", label: "Database", icon: Database },
      { href: "/admin/logs", label: "System Logs", icon: Terminal },
      { href: "/admin/backups", label: "Backups", icon: HardDrive },
    ],
  },
  {
    title: "Platform",
    items: [
      { href: "/admin/settings", label: "General", icon: Settings },
      { href: "/admin/seo", label: "SEO & Branding", icon: Search },
      { href: "/admin/appearance", label: "Appearance", icon: Palette },
      { href: "/admin/security", label: "Security", icon: Lock },
      { href: "/admin/integrations", label: "Integrations", icon: Zap },
      { href: "/admin/export", label: "Export / Import", icon: Download },
      { href: "/admin/admins", label: "Admin Access", icon: UserCog },
    ],
  },
];

export function AdminSidebar({ adminRole }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleSection = (title: string) => {
    setCollapsed(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const isActive = (href: string) => href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col h-full border-r overflow-hidden"
      style={{ background: "var(--admin-sidebar-bg)", borderColor: "var(--admin-border)" }}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 flex-shrink-0" style={{ borderBottom: "1px solid var(--admin-border)" }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--admin-accent)" }}>
          <LobsterIcon size={14} className="text-white" />
        </div>
        <div>
          <p className="text-xs font-bold tracking-wide" style={{ color: "var(--admin-text)" }}>JARVIS.MD</p>
          <p className="text-[10px]" style={{ color: "var(--admin-text-muted)" }}>{adminRole === "super_admin" ? "Super Admin" : "Admin"}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navSections.map((section) => {
          const isOpen = !collapsed[section.title];
          return (
            <div key={section.title} className="mb-1">
              <button onClick={() => toggleSection(section.title)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-md mb-0.5"
                style={{ color: "var(--admin-text-muted)" }}>
                <span className="text-[10px] font-semibold uppercase tracking-widest">{section.title}</span>
                {isOpen ? <ChevronDown className="w-3 h-3 opacity-50" /> : <ChevronRight className="w-3 h-3 opacity-50" />}
              </button>

              {isOpen && section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link key={item.href} href={item.href}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all mb-0.5"
                    style={{
                      background: active ? "var(--admin-accent)" : "transparent",
                      color: active ? "white" : "var(--admin-text-secondary)",
                    }}
                    onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "var(--admin-hover)"; }}
                    onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                    <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-bold px-1 py-0.5 rounded"
                        style={{
                          background: item.badgeType === "red" ? "#E23D2820" : item.badgeType === "green" ? "#10B98120" : item.badgeType === "amber" ? "#F59E0B20" : "#6B728020",
                          color: item.badgeType === "red" ? "#E23D28" : item.badgeType === "green" ? "#10B981" : item.badgeType === "amber" ? "#F59E0B" : "#6B7280",
                        }}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Back to app */}
      <div className="px-2 pb-3 flex-shrink-0" style={{ borderTop: "1px solid var(--admin-border)" }}>
        <Link href="/chat"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs mt-3 transition-all"
          style={{ color: "var(--admin-text-muted)" }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "var(--admin-hover)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Jarvis
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;
