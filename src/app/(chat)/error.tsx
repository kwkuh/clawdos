"use client";

import { useEffect } from "react";

export default function ChatError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Report error to server
    fetch("/api/client-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        digest: error.digest,
        page: "/chat",
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {});
  }, [error]);

  return (
    <div style={{ minHeight: "100vh", background: "#050505", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ maxWidth: "600px", width: "100%", textAlign: "center" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", color: "#E23D28" }}>Something went wrong</h2>
        <div style={{ background: "#111", borderRadius: "8px", padding: "1rem", marginBottom: "1.5rem", textAlign: "left", fontSize: "0.85rem", fontFamily: "monospace", color: "#ff6b6b", maxHeight: "200px", overflow: "auto", wordBreak: "break-all" }}>
          {error.message}
        </div>
        {error.stack && (
          <details style={{ marginBottom: "1.5rem", textAlign: "left" }}>
            <summary style={{ cursor: "pointer", color: "#888", fontSize: "0.8rem" }}>Stack trace</summary>
            <pre style={{ background: "#111", borderRadius: "8px", padding: "1rem", fontSize: "0.7rem", color: "#888", overflow: "auto", maxHeight: "300px", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
              {error.stack}
            </pre>
          </details>
        )}
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button onClick={reset} style={{ padding: "0.5rem 1.5rem", background: "#E23D28", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.9rem" }}>
            Try Again
          </button>
          <button onClick={() => window.location.href = "/login"} style={{ padding: "0.5rem 1.5rem", background: "#222", color: "#fff", border: "1px solid #333", borderRadius: "6px", cursor: "pointer", fontSize: "0.9rem" }}>
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
