
"use client";

import { Shield, RefreshCw } from "lucide-react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-screen bg-[#050707] flex items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 bg-red-500/5 blur-3xl rounded-full" />
        <div className="relative bg-[#0a0a0a] border border-red-500/20 p-8 rounded-2xl text-center max-w-md">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-red-400" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Something went wrong</h2>
          <p className="text-sm text-white/50 mb-4">{error.message || "An unexpected error occurred"}</p>
          <button onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] text-white text-sm font-medium hover:bg-white/[0.1] border border-white/[0.08]">
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        </div>
      </div>
    </div>
  );
}

