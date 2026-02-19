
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
  variant?: "default" | "accent" | "gradient";
}

export function StatCard({ title, value, subtitle, icon: Icon, color = "text-jarvis-accent", trend, variant = "default" }: StatCardProps) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl border transition-all hover:border-white/[0.1] group",
      variant === "gradient"
        ? "bg-gradient-to-br from-jarvis-accent/[0.06] to-transparent border-jarvis-accent/10"
        : variant === "accent"
        ? "bg-jarvis-accent/[0.03] border-jarvis-accent/[0.08]"
        : "bg-white/[0.015] border-white/[0.06]"
    )}>
      {/* Hover glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-jarvis-accent/[0.03] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
            variant === "gradient" ? "bg-jarvis-accent/10" : "bg-white/[0.04]"
          )}>
            <Icon className={cn("w-5 h-5", color)} />
          </div>
          {trend && (
            <span className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded-full",
              trend.value >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
            )}>
              {trend.value >= 0 ? "+" : ""}{trend.value}% {trend.label}
            </span>
          )}
        </div>
        <p className="text-2xl font-bold text-jarvis-text-primary tracking-tight">{typeof value === "number" ? value.toLocaleString() : value}</p>
        <p className="text-xs text-jarvis-text-secondary mt-1 font-medium">{title}</p>
        {subtitle && <p className="text-[10px] text-jarvis-text-muted mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

