import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Trust Badge component
 * Small badges to show trust indicators (security, guarantees, etc.)
 */

export interface TrustBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Icon to display */
  icon?: React.ReactNode;
  /** Badge text */
  text: string;
  /** Badge variant */
  variant?: "default" | "success" | "accent" | "warning";
  /** Size variant */
  size?: "sm" | "md" | "lg";
}

const variantStyles: Record<string, { bg: string; text: string; icon: string }> = {
  default: {
    bg: "bg-[#F5F5F8]",
    text: "text-[#404059]",
    icon: "text-[#0066FF]",
  },
  success: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    icon: "text-[#10B981]",
  },
  accent: {
    bg: "bg-[#E6FFFA]",
    text: "text-[#0D4F4A]",
    icon: "text-[#40E0D0]",
  },
  warning: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    icon: "text-[#F59E0B]",
  },
};

const sizeStyles: Record<string, { container: string; icon: string; text: string }> = {
  sm: {
    container: "px-3 py-1.5 gap-1.5",
    icon: "w-4 h-4",
    text: "text-xs",
  },
  md: {
    container: "px-4 py-2 gap-2",
    icon: "w-5 h-5",
    text: "text-sm",
  },
  lg: {
    container: "px-5 py-2.5 gap-2.5",
    icon: "w-5 h-5",
    text: "text-base",
  },
};

// Default icons if none provided
const defaultIcons: Record<string, React.ReactNode> = {
  default: (
    <svg fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  ),
  success: (
    <svg fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2.5 2.5a1 1 0 001.414 0l5-5z" clipRule="evenodd" />
    </svg>
  ),
};

const TrustBadge = React.forwardRef<HTMLDivElement, TrustBadgeProps>(
  (
    {
      className,
      icon,
      text,
      variant = "default",
      size = "md",
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];
    const sizes = sizeStyles[size];
    const displayIcon = icon ?? defaultIcons[variant] ?? defaultIcons.default;

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full font-medium",
          styles.bg,
          styles.text,
          sizes.container,
          className
        )}
        {...props}
      >
        <span className={cn(styles.icon, sizes.icon)} aria-hidden="true">
          {displayIcon}
        </span>
        <span className={sizes.text}>{text}</span>
      </div>
    );
  }
);

TrustBadge.displayName = "TrustBadge";

export { TrustBadge };
