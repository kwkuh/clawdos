"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  trend?: { value: number; label: string };
}

export function StatCard({ title, value, subtitle, icon: Icon, color = "text-jarvis-accent", trend }: StatCardProps) {
  return (
    <div className="glass-strong p-5 rounded-2xl">
      <div className="flex items-start justify-between mb-3">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-white/[0.06]")}>
          <Icon className={cn("w-5 h-5", color)} />
        </div>
        {trend && (
          <span className={cn("text-xs px-2 py-0.5 rounded-full", trend.value >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400")}>
            {trend.value >= 0 ? "+" : ""}{trend.value}% {trend.label}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-jarvis-text-primary">{typeof value === "number" ? value.toLocaleString() : value}</p>
      <p className="text-sm text-jarvis-text-secondary mt-0.5">{title}</p>
      {subtitle && <p className="text-xs text-jarvis-text-muted mt-1">{subtitle}</p>}
    </div>
  );
}
