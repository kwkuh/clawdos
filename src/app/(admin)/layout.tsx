"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AdminSidebar from "@/components/admin/sidebar";
import { Shield } from "lucide-react";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && session?.user?.email && !ADMIN_EMAILS.includes(session.user.email)) router.push("/chat");
  }, [status, session, router]);

  if (status === "loading") return <div className="min-h-screen bg-jarvis-bg flex items-center justify-center"><div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" /></div>;

  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return <div className="min-h-screen bg-jarvis-bg flex items-center justify-center"><div className="glass-strong p-8 rounded-2xl text-center"><Shield className="w-12 h-12 text-red-400 mx-auto mb-4" /><h2 className="text-lg font-bold text-jarvis-text-primary mb-2">Access Denied</h2><p className="text-jarvis-text-secondary text-sm">Admin access required.</p></div></div>;
  }

  return <div className="flex h-screen bg-jarvis-bg overflow-hidden"><AdminSidebar /><main className="flex-1 overflow-y-auto">{children}</main></div>;
}
