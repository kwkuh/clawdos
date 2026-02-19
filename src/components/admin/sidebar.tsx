"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Shield, LayoutDashboard, Users, Cpu, BarChart3, Settings, Boxes, ArrowLeft } from "lucide-react";

const navItems = [
  { href: "/admin", label: "Command Center", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/models", label: "Models & Routing", icon: Boxes },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/system", label: "System", icon: Cpu },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 h-screen flex flex-col glass-strong border-r border-white/[0.06] sticky top-0">
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-jarvis-accent" />
          <div>
            <p className="text-xs font-semibold text-jarvis-text-primary">Admin Panel</p>
            <p className="text-[10px] text-jarvis-text-muted">Jarvis.md</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                active
                  ? "bg-jarvis-accent/10 text-jarvis-accent border border-jarvis-accent/15"
                  : "text-jarvis-text-secondary hover:text-jarvis-text-primary hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        <Link href="/chat" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-jarvis-text-muted hover:text-jarvis-text-primary hover:bg-white/[0.04] transition-all">
          <ArrowLeft className="w-4 h-4" />
          Back to Chat
        </Link>
      </div>
    </aside>
  );
}
