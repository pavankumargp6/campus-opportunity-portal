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
    let colorClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";

    if (variant === "type" && value && TYPE_COLORS[value]) {
      colorClasses += ` ${TYPE_COLORS[value].bg} ${TYPE_COLORS[value].text} ${TYPE_COLORS[value].border} border`;
    } else if (variant === "mode" && value && MODE_BADGES[value]) {
      colorClasses += ` ${MODE_BADGES[value].color} border`;
    } else if (variant === "cost" && value && COST_BADGES[value]) {
      colorClasses += ` ${COST_BADGES[value].color} border`;
    } else if (variant === "tag" && value && TAG_COLORS[value]) {
      colorClasses += ` ${TAG_COLORS[value]} text-white`;
    } else if (variant === "status") {
      const statusColors: Record<string, string> = {
        saved: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
        applied: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
        interested: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
        dismissed: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
        pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
        approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
        rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      };
      colorClasses += ` ${statusColors[value || ""] || "bg-gray-100 text-gray-800"} border`;
    } else {
      colorClasses += " bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }

    return (
      <span ref={ref} className={cn(colorClasses, className)} {...props}>
        {children || value}
      </span>
    );
  }
);

Badge.displayName = "Badge";