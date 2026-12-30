"use client";
import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Search, Trash2, ChevronLeft, ChevronRight, Loader2, User, X, ArrowLeft, Bot, Clock, Coins } from "lucide-react";
import { cn } from "@/lib/utils";

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
}

function formatDate(d: string) {
  return new Date(d).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function ConversationsPage() {
  const [data, setData] = useState<any>({ conversations: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Detail panel state
  const [activeConvo, setActiveConvo] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/conversations?page=${page}&search=${search}`);
    setData(await res.json());
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openConversation = async (id: string) => {
    setDetailLoading(true);
    const res = await fetch(`/api/admin/conversations?conversationId=${id}`);
    const json = await res.json();
    setActiveConvo(json.conversation);
    setDetailLoading(false);
  };

  const toggleSelect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const deleteSelected = async () => {
    if (!confirm(`Delete ${selected.size} conversations and all their messages?`)) return;
    await fetch("/api/admin/conversations", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selected) }),
    });
    setSelected(new Set());
    fetchData();
  };

  // - Detail panel -
  if (activeConvo) {
    const msgs = activeConvo.messages || [];
    const u = activeConvo.user;
    const totalCost = msgs.reduce((sum: number, m: any) => sum + (Number(m.cost) || 0), 0);

    return (
      <div className="p-8 max-w-5xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => setActiveConvo(null)}
            className="p-2 rounded-lg hover:bg-black/[0.04] transition-colors">
            <ArrowLeft className="w-4 h-4 text-[#6B6B6B]" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-[#1A1A1A] truncate">{activeConvo.title || "Untitled"}</h1>
            <div className="flex items-center gap-4 text-[11px] text-[#9B9B9B]">
              <span className="flex items-center gap-1"><User className="w-3 h-3" />{u?.name || u?.email || "Unknown"}</span>
              <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{msgs.length} messages</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(activeConvo.createdAt)}</span>
              {totalCost > 0 && <span className="flex items-center gap-1"><Coins className="w-3 h-3" />${totalCost.toFixed(4)} cost</span>}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="space-y-3">
          {msgs.map((m: any) => (
            <div key={m.id} className={cn(
              "rounded-xl p-4 text-sm",
              m.role === "user"
                ? "bg-black/[0.03] border border-black/[0.06] ml-8"
                : m.role === "assistant"
                  ? "bg-clawdos-accent/[0.04] border border-clawdos-accent/[0.1] mr-8"
                  : "bg-yellow-50 border border-yellow-200/50 mx-16 text-center text-[11px]"
            )}>
              <div className="flex items-center gap-2 mb-2">
                {m.role === "user" ? (
                  <div className="w-5 h-5 rounded-full bg-black/[0.08] flex items-center justify-center">
                    <User className="w-3 h-3 text-[#6B6B6B]" />
                  </div>
                ) : m.role === "assistant" ? (
                  <div className="w-5 h-5 rounded-full bg-clawdos-accent/20 flex items-center justify-center">
                    <Bot className="w-3 h-3 text-clawdos-accent" />
                  </div>
                ) : null}
                <span className="text-[10px] font-semibold text-[#9B9B9B] uppercase">{m.role}</span>
                <span className="text-[10px] text-[#BEBEBE] ml-auto">{formatDate(m.createdAt)}</span>
                {m.model && <span className="text-[9px] px-1.5 py-0.5 bg-black/[0.04] rounded text-[#9B9B9B]">{m.model}</span>}
              </div>
              <div className="text-[#1A1A1A] whitespace-pre-wrap break-words leading-relaxed text-[13px]">
                {m.content}
              </div>
              {(m.inputTokens || m.outputTokens || m.cost) && (
                <div className="mt-2 flex gap-3 text-[9px] text-[#BEBEBE]">
                  {m.inputTokens > 0 && <span>{m.inputTokens} in</span>}
                  {m.outputTokens > 0 && <span>{m.outputTokens} out</span>}
                  {Number(m.cost) > 0 && <span>${Number(m.cost).toFixed(4)}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // - Conversation list -
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-clawdos-accent/20 to-clawdos-accent/5 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-clawdos-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">Conversations</h1>
            <p className="text-body-sm text-[#9B9B9B]">{data.total} total conversations</p>
          </div>
        </div>
        {selected.size > 0 && (
          <button onClick={deleteSelected} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100">
            <Trash2 className="w-3.5 h-3.5" /> Delete {selected.size}
          </button>
        )}
      </div>

      {/* Search  -  now searches title, user name, and email */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9B9B9B]" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by title, user name, or email..."
          className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-black/[0.08] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-clawdos-accent/30" />
      </div>

      {/* Table */}
      <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-black/[0.08]">
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase w-8"></th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase">Title</th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase">User</th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase">Agent</th>
              <th className="px-4 py-3 text-center text-[10px] font-semibold text-[#9B9B9B] uppercase">Msgs</th>
              <th className="px-4 py-3 text-right text-[10px] font-semibold text-[#9B9B9B] uppercase">Updated</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin text-[#9B9B9B] mx-auto" /></td></tr>
            ) : !data.conversations?.length ? (
              <tr><td colSpan={6} className="text-center py-12 text-[#9B9B9B] text-sm">No conversations found</td></tr>
            ) : data.conversations.map((c: any) => (
              <tr key={c.id} onClick={() => openConversation(c.id)}
                className="border-b border-white/[0.03] hover:bg-black/[0.02] transition-colors cursor-pointer">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(c.id)}
                    onChange={() => {}} onClick={(e) => toggleSelect(e, c.id)}
                    className="rounded border-white/20" />
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs font-medium text-[#1A1A1A] truncate max-w-xs">{c.title || "Untitled"}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-black/[0.05] flex items-center justify-center">
                      <User className="w-3 h-3 text-[#9B9B9B]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-[#1A1A1A] font-medium block truncate">{c.user?.name || " - "}</span>
                      <span className="text-[10px] text-[#9B9B9B] block truncate">{c.user?.email || ""}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-[10px] px-1.5 py-0.5 bg-clawdos-accent/10 text-clawdos-accent rounded font-medium">
                    {c.user?.agentName || " - "}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="text-[11px] text-[#9B9B9B]">{c._count?.messages || 0}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="text-[10px] text-[#9B9B9B]">{timeAgo(c.updatedAt)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="p-2 rounded-lg hover:bg-black/[0.04] disabled:opacity-30">
            <ChevronLeft className="w-4 h-4 text-[#9B9B9B]" />
          </button>
          <span className="text-xs text-[#9B9B9B]">Page {page} of {data.pages}</span>
          <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages}
            className="p-2 rounded-lg hover:bg-black/[0.04] disabled:opacity-30">
            <ChevronRight className="w-4 h-4 text-[#9B9B9B]" />
          </button>
        </div>
      )}

      {/* Loading overlay for detail */}
      {detailLoading && (
        <div className="fixed inset-0 bg-white/80 flex items-center justify-center z-50">
          <Loader2 className="w-6 h-6 animate-spin text-clawdos-accent" />
        </div>
      )}
    </div>
  );
}
