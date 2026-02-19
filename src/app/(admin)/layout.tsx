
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

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#050707] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-jarvis-accent to-jarvis-accent/60 flex items-center justify-center shadow-lg shadow-jarvis-accent/20 animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-jarvis-accent animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1.5 h-1.5 rounded-full bg-jarvis-accent animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1.5 h-1.5 rounded-full bg-jarvis-accent animate-bounce" />
          </div>
          <p className="text-xs text-jarvis-text-muted font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return (
      <div className="min-h-screen bg-[#050707] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-red-500/5 blur-3xl rounded-full" />
          <div className="relative bg-[#0a0a0a] border border-red-500/20 p-10 rounded-3xl text-center max-w-sm">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-5">
              <Shield className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-lg font-bold text-jarvis-text-primary mb-2">Access Denied</h2>
            <p className="text-sm text-jarvis-text-muted">You don't have permission to access the admin panel.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#050707] overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-gradient-to-br from-[#050707] via-[#050505] to-[#070909]">
        {/* Subtle ambient glow on content area */}
        <div className="relative min-h-full">
          <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-jarvis-accent/[0.015] rounded-full blur-[120px] pointer-events-none" />
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

