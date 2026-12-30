"use client";
import { useState, useEffect } from "react";
import { X, Info, CheckCircle, AlertTriangle, Zap } from "lucide-react";

const ICONS: Record<string, any> = { info: Info, success: CheckCircle, warning: AlertTriangle, promo: Zap };
const COLORS: Record<string, { bg: string; text: string; border: string }> = {
  info: { bg: "rgba(14,165,233,0.1)", text: "#0EA5E9", border: "rgba(14,165,233,0.2)" },
  success: { bg: "rgba(16,185,129,0.1)", text: "#10B981", border: "rgba(16,185,129,0.2)" },
  warning: { bg: "rgba(245,158,11,0.1)", text: "#F59E0B", border: "rgba(245,158,11,0.2)" },
  promo: { bg: "rgba(139,92,246,0.1)", text: "#8B5CF6", border: "rgba(139,92,246,0.2)" },
};

export function AnnouncementBanner() {
  const [banner, setBanner] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const dismissedKey = "clawdos_announcement_dismissed";
    fetch("/api/admin/announcements")
      .then(r => r.json())
      .then(d => {
        if (!d.active || !d.message) return;
        // Check if already dismissed (store message hash)
        const dismissedMsg = localStorage.getItem(dismissedKey);
        if (dismissedMsg === d.message) return;
        setBanner(d);
      })
      .catch(() => {});
  }, []);

  const dismiss = () => {
    if (banner?.message) localStorage.setItem("clawdos_announcement_dismissed", banner.message);
    setDismissed(true);
  };

  if (!banner || dismissed) return null;

  const style = COLORS[banner.type] || COLORS.info;
  const Icon = ICONS[banner.type] || Info;

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 text-sm" style={{ background: style.bg, borderBottom: `1px solid ${style.border}` }}>
      <Icon className="w-4 h-4 flex-shrink-0" style={{ color: style.text }} />
      <p className="flex-1 text-xs" style={{ color: "rgba(255,255,255,0.85)" }}>{banner.message}</p>
      {banner.link && (
        <a href={banner.link} className="text-xs font-medium px-2.5 py-1 rounded-lg flex-shrink-0"
          style={{ background: style.text, color: "white" }}>
          View -{'>'}
        </a>
      )}
      <button onClick={dismiss} className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity">
        <X className="w-3.5 h-3.5" style={{ color: "rgba(255,255,255,0.7)" }} />
      </button>
    </div>
  );
}
