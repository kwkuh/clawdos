"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AdminSidebar from "@/components/admin/sidebar";
import { Shield, Loader2 } from "lucide-react";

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
      <div className="admin-light min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--admin-accent)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--admin-text-muted)" }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return (
      <div className="admin-light min-h-screen flex items-center justify-center" style={{ background: "var(--admin-bg-secondary)" }}>
        <div className="admin-card p-10 text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "#FFEBEA" }}>
            <Shield className="w-7 h-7" style={{ color: "#CC1F11" }} />
          </div>
          <h2 className="text-lg font-bold" style={{ color: "var(--admin-text)" }}>Access Denied</h2>
          <p className="text-sm mt-2" style={{ color: "var(--admin-text-secondary)" }}>You don&apos;t have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-light flex h-screen overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto" style={{ background: "var(--admin-bg-secondary)" }}>
        <div className="p-8 max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
