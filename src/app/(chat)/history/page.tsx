"use client";

import { History, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Conv { id: string; title: string; updatedAt: string; _count?: { messages: number }; }

export default function HistoryPage() {
  const [convs, setConvs] = useState<Conv[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/conversations").then(r => r.json()).then(d => {
      const list = Array.isArray(d) ? d : (d.conversations || []);
      setConvs(list);
    }).catch(() => {});
  }, []);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
            <History className="w-5 h-5 text-clawdos-text-secondary" />
          </div>
          <h1 className="text-display-sm text-clawdos-text-primary">History</h1>
        </div>

        {convs.length === 0 ? (
          <div className="text-center py-16">
            <MessageSquare className="w-12 h-12 text-white/[0.08] mx-auto mb-4" />
            <h3 className="text-body font-medium text-clawdos-text-primary mb-1">No conversations yet</h3>
            <p className="text-body-sm text-clawdos-text-muted">Start a chat to see your history here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {convs.map(c => (
              <button key={c.id} onClick={() => router.push(`/chat?c=${c.id}`)}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1] transition-all text-left">
                <MessageSquare className="w-5 h-5 text-clawdos-text-muted flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-body-sm font-medium text-clawdos-text-primary truncate">{c.title}</div>
                  <div className="text-micro text-clawdos-text-muted">{new Date(c.updatedAt).toLocaleDateString()}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
