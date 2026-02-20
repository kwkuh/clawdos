"use client";

import { useSession } from "next-auth/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useCallback, Suspense } from "react";
import { Sidebar } from "@/components/chat/sidebar";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  pinned: boolean;
}

function ChatLayoutInner({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (!session) return;
    fetch("/api/onboarding").then(r => r.json()).then(d => {
      setOnboarded(d.onboarded ?? false);
      if (!d.onboarded && !pathname.includes("onboarding")) {
        router.replace("/onboarding");
      }
    }).catch(() => setOnboarded(true));
  }, [session, pathname, router]);

  useEffect(() => {
    const c = searchParams.get("c");
    if (c) setActiveConversationId(c);
  }, [searchParams]);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.conversations || []);
        setConversations(list);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (session && onboarded) fetchConversations();
  }, [session, onboarded, fetchConversations]);

  const handleNewChat = () => {
    setActiveConversationId(null);
    router.push("/chat");
  };

  const handleSelect = (id: string) => {
    setActiveConversationId(id);
    router.push(`/chat?c=${id}`);
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: "DELETE" });
      fetchConversations();
      if (activeConversationId === id) { setActiveConversationId(null); router.push("/chat"); }
    } catch {}
  };

  const handleRename = async (id: string, title: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
      fetchConversations();
    } catch {}
  };

  if (status === "loading" || onboarded === null) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#E23D28]/50 rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;
  if (pathname.includes("onboarding")) return <>{children}</>;

  return (
    <div className="flex h-screen bg-[#0A0A0F] overflow-hidden">
      <Sidebar conversations={conversations} activeId={activeConversationId || undefined} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} onSelect={handleSelect} onNew={handleNewChat} onDelete={handleDelete} onRename={handleRename} />
      <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#E23D28]/50 rounded-full animate-spin" />
      </div>
    }>
      <ChatLayoutInner>{children}</ChatLayoutInner>
    </Suspense>
  );
}
