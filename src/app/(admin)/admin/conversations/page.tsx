"use client";
import { Clock, FileText, Layers, MessageSquare, Wrench } from "lucide-react";

export default function AdminConversationsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jarvis-accent/20 to-jarvis-accent/5 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-jarvis-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-jarvis-text-primary tracking-tight">Conversations</h1>
            <p className="text-body-sm text-jarvis-text-muted">Browse and manage all user conversations</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-jarvis-accent/10 bg-gradient-to-r from-jarvis-accent/[0.03] to-transparent p-6">
        <div className="absolute top-0 right-0 w-40 h-40 bg-jarvis-accent/[0.03] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-jarvis-accent/10 flex items-center justify-center">
            <Wrench className="w-6 h-6 text-jarvis-accent" />
          </div>
          <div>
            <h2 className="text-body-sm font-semibold text-jarvis-text-primary">Under Development</h2>
            <p className="text-micro text-jarvis-text-muted mt-0.5">This module is being built. Features will be available soon.</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <Clock className="w-3 h-3 text-jarvis-text-muted" />
            <span className="text-[10px] text-jarvis-text-muted font-medium">Coming Soon</span>
          </div>
        </div>
      </div>

      {/* Feature Preview Cards */}
      <div>
        <h2 className="text-body-sm font-semibold text-jarvis-text-secondary mb-4">Planned Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white/[0.015] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.025] hover:border-white/[0.08] transition-all group">
          <div className="w-10 h-10 rounded-xl bg-jarvis-accent/[0.06] flex items-center justify-center mb-3 group-hover:bg-jarvis-accent/[0.1] transition-colors">
            <MessageSquare className="w-5 h-5 text-jarvis-accent/70" />
          </div>
          <h3 className="text-body-sm font-semibold text-jarvis-text-primary mb-1">Conversation Browser</h3>
          <p className="text-micro text-jarvis-text-muted leading-relaxed">Search and browse all conversations across all users</p>
        </div>
        <div className="bg-white/[0.015] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.025] hover:border-white/[0.08] transition-all group">
          <div className="w-10 h-10 rounded-xl bg-jarvis-accent/[0.06] flex items-center justify-center mb-3 group-hover:bg-jarvis-accent/[0.1] transition-colors">
            <FileText className="w-5 h-5 text-jarvis-accent/70" />
          </div>
          <h3 className="text-body-sm font-semibold text-jarvis-text-primary mb-1">Message Inspector</h3>
          <p className="text-micro text-jarvis-text-muted leading-relaxed">Read individual messages, tokens used, costs charged</p>
        </div>
        <div className="bg-white/[0.015] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.025] hover:border-white/[0.08] transition-all group">
          <div className="w-10 h-10 rounded-xl bg-jarvis-accent/[0.06] flex items-center justify-center mb-3 group-hover:bg-jarvis-accent/[0.1] transition-colors">
            <Layers className="w-5 h-5 text-jarvis-accent/70" />
          </div>
          <h3 className="text-body-sm font-semibold text-jarvis-text-primary mb-1">Bulk Actions</h3>
          <p className="text-micro text-jarvis-text-muted leading-relaxed">Archive, delete, or export conversations in bulk</p>
        </div>
        </div>
      </div>
    </div>
  );
}

