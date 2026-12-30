"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Sidebar } from "@/components/chat/sidebar";
import { AnnouncementBanner } from "@/components/chat/announcement-banner";

interface Conversation { id: string; title: string; updatedAt: string; pinned?: boolean; }

export function ChatShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>();

  const loadConversations = useCallback(async () => {
    try {
      const r = await fetch("/api/conversations");
      if (r.ok) {
        const d = await r.json();
        setConversations(d.conversations || []);
      }
    } catch (_e) {}
  }, []);

  useEffect(() => {
    loadConversations();
    // Read active conversation from query string ?c=<id>
    const c = searchParams.get("c");
    setActiveId(c ?? undefined);
  }, [pathname, searchParams, loadConversations]);

  const handleNew = useCallback(() => {
    router.push("/chat");
    setActiveId(undefined);
  }, [router]);

  const handleSelect = useCallback((id: string) => {
    router.push(`/chat?c=${id}`);
    setActiveId(id);
  }, [router]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: "DELETE" });
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeId === id) { router.push("/chat"); setActiveId(undefined); }
    } catch (_e) {}
  }, [activeId, router]);

  const handleRename = useCallback(async (id: string, title: string) => {
    try {
      await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setConversations(prev => prev.map(c => c.id === id ? { ...c, title } : c));
    } catch (_e) {}
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-clawdos-bg">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
        onSelect={handleSelect}
        onNew={handleNew}
        onDelete={handleDelete}
        onRename={handleRename}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AnnouncementBanner />
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
