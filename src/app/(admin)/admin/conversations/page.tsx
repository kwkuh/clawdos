"use client";
import { useState, useEffect } from "react";
import { MessageSquare, Search, Trash2, ChevronLeft, ChevronRight, Loader2, User } from "lucide-react";
import { cn } from "@/lib/utils";

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "now"; if (s < 3600) return Math.floor(s / 60) + "m"; if (s < 86400) return Math.floor(s / 3600) + "h"; return Math.floor(s / 86400) + "d";
}

export default function ConversationsPage() {
  const [data, setData] = useState<any>({ conversations: [], total: 0, pages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/conversations?page=${page}&search=${search}`);
    setData(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [page, search]);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const deleteSelected = async () => {
    if (!confirm(`Delete ${selected.size} conversations?`)) return;
    await fetch("/api/admin/conversations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: Array.from(selected) }) });
    setSelected(new Set());
    fetchData();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-jarvis-accent" />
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

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9B9B9B]" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search conversations..."
          className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-black/[0.08] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:border-jarvis-accent/30" />
      </div>

      {/* Table */}
      <div className="bg-white/[0.02] border border-black/[0.08] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-black/[0.08]">
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase w-8"></th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase">Title</th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold text-[#9B9B9B] uppercase">User</th>
              <th className="px-4 py-3 text-center text-[10px] font-semibold text-[#9B9B9B] uppercase">Messages</th>
              <th className="px-4 py-3 text-right text-[10px] font-semibold text-[#9B9B9B] uppercase">Updated</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin text-[#9B9B9B] mx-auto" /></td></tr>
            ) : data.conversations?.map((c: any) => (
              <tr key={c.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)}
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
                    <span className="text-[11px] text-[#6B6B6B]">{c.user?.name || c.user?.email || "—"}</span>
                  </div>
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
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg hover:bg-black/[0.04] disabled:opacity-30">
            <ChevronLeft className="w-4 h-4 text-[#9B9B9B]" />
          </button>
          <span className="text-xs text-[#9B9B9B]">Page {page} of {data.pages}</span>
          <button onClick={() => setPage(p => Math.min(data.pages, p + 1))} disabled={page === data.pages} className="p-2 rounded-lg hover:bg-black/[0.04] disabled:opacity-30">
            <ChevronRight className="w-4 h-4 text-[#9B9B9B]" />
          </button>
        </div>
      )}
    </div>
  );
}
