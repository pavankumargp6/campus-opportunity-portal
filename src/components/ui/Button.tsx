"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-[2px] font-medium tracking-[0.01em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary:
        "border border-transparent bg-[#2f5541] text-[#fbf8ef] hover:bg-[#264634] dark:bg-[#8fbfa3] dark:text-[#12140f] dark:hover:bg-[#a3cfb4]",
      secondary:
        "border border-rule-strong bg-transparent text-ink hover:bg-surface-2",
      ghost:
        "border border-transparent text-ink-soft hover:bg-surface-2 hover:text-ink",
      destructive:
        "border border-transparent bg-rust text-[#fbf8ef] hover:opacity-90",
      outline:
        "border border-rule-strong bg-transparent text-ink hover:border-ink hover:bg-surface-2",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-[13px]",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-[15px]",
      icon: "p-2",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
