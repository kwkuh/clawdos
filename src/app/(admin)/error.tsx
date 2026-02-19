"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="admin-card p-8 text-center max-w-md">
        <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center" style={{ background: "#FFEBEA" }}>
          <span className="text-xl">⚠️</span>
        </div>
        <h2 className="text-lg font-bold mb-2" style={{ color: "var(--admin-text)" }}>Something went wrong</h2>
        <p className="text-sm mb-4" style={{ color: "var(--admin-text-secondary)" }}>{error.message}</p>
        <button onClick={reset} className="admin-btn-primary">Try Again</button>
      </div>
    </div>
  );
}
