"use client";
import { cn } from "@/lib/utils";
import { forwardRef, ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button ref={ref} className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-300 active:scale-[0.98] tracking-[-0.01em] whitespace-nowrap",
        {
          "bg-clawdos-accent hover:bg-clawdos-accent-hover text-white rounded-xl shadow-lg shadow-clawdos-accent/15 hover:shadow-clawdos-accent/25": variant === "primary",
          "bg-white/[0.06] hover:bg-white/[0.1] text-clawdos-text-primary border border-white/[0.08] hover:border-white/[0.15] rounded-xl": variant === "secondary" || variant === "outline",
          "hover:bg-white/[0.05] text-clawdos-text-secondary hover:text-clawdos-text-primary rounded-xl": variant === "ghost",
        },
        { "px-3 py-1.5 text-body-sm": size === "sm", "px-5 py-2.5 text-body-sm": size === "md", "px-7 py-3.5 text-body": size === "lg" },
        className
      )} {...props}>{children}</button>
    );
  }
);
Button.displayName = "Button";
