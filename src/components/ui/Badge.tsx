"use client";

import { forwardRef, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { TYPE_COLORS, MODE_BADGES, COST_BADGES, TAG_COLORS } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "type" | "mode" | "cost" | "tag" | "status";
  value?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", value, children, ...props }, ref) => {
    let colorClasses =
      "inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[11px] font-medium leading-[1.5] tracking-[0.01em]";

    if (variant === "type" && value && TYPE_COLORS[value]) {
      colorClasses += ` ${TYPE_COLORS[value].bg} ${TYPE_COLORS[value].text} ${TYPE_COLORS[value].border}`;
    } else if (variant === "mode" && value && MODE_BADGES[value]) {
      colorClasses += ` ${MODE_BADGES[value].color} border-rule`;
    } else if (variant === "cost" && value && COST_BADGES[value]) {
      colorClasses += ` ${COST_BADGES[value].color} border-rule`;
    } else if (variant === "tag" && value) {
      colorClasses += ` ${TAG_COLORS[value] || "bg-surface-2 text-ink-soft border-rule"}`;
    } else if (variant === "status") {
      const statusColors: Record<string, string> = {
        saved: "bg-moss-soft text-moss border-rule",
        applied: "bg-moss-soft text-moss border-rule",
        interested: "bg-gold-soft text-gold border-rule",
        dismissed: "bg-surface-2 text-muted border-rule",
        pending: "bg-gold-soft text-gold border-rule",
        approved: "bg-moss-soft text-moss border-rule",
        rejected: "bg-rust-soft text-rust border-rule",
      };
      colorClasses += ` ${statusColors[value || ""] || "bg-surface-2 text-muted border-rule"}`;
    } else {
      colorClasses += " bg-surface-2 text-ink-soft border-rule";
    }

    return (
      <span ref={ref} className={cn(colorClasses, className)} {...props}>
        {children || value}
      </span>
    );
  }
);

Badge.displayName = "Badge";
