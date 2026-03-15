import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Callout component with left border accent
 * Variants: info, warning, quote
 */

const calloutVariants = cva(
  "p-4 md:p-6 rounded-r-lg border-l-4 my-6",
  {
    variants: {
      variant: {
        info: cn(
          "bg-[#E6F0FF]",
          "border-[#0066FF]",
          "text-[#001F3F]"
        ),
        warning: cn(
          "bg-[#FEF3C7]",
          "border-[#F59E0B]",
          "text-[#92400E]"
        ),
        quote: cn(
          "bg-[#F5F5F8]",
          "border-[#FF6B00]",
          "text-[#2D2D44]",
          "italic"
        ),
        success: cn(
          "bg-[#D1FAE5]",
          "border-[#10B981]",
          "text-[#065F46]"
        ),
        error: cn(
          "bg-[#FEE2E2]",
          "border-[#EF4444]",
          "text-[#991B1B]"
        ),
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

export interface CalloutProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof calloutVariants> {
  /** Optional title */
  title?: string;
  /** Icon to display (auto-set based on variant if not provided) */
  icon?: React.ReactNode;
  /** Show icon */
  showIcon?: boolean;
}

const defaultIcons: Record<string, React.ReactNode> = {
  info: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
  ),
  quote: (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
    </svg>
  ),
  success: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
    </svg>
  ),
};

const Callout = React.forwardRef<HTMLDivElement, CalloutProps>(
  (
    { className, variant = "info", title, icon, showIcon = true, children, ...props },
    ref
  ) => {
    const displayIcon = icon ?? (showIcon ? defaultIcons[variant || "info"] : null);

    return (
      <div
        ref={ref}
        className={cn(calloutVariants({ variant }), className)}
        role={variant === "warning" || variant === "error" ? "alert" : undefined}
        {...props}
      >
        <div className="flex gap-3">
          {displayIcon && (
            <div className="flex-shrink-0 mt-0.5">{displayIcon}</div>
          )}
          <div className="flex-1">
            {title && (
              <p className="font-semibold mb-1">{title}</p>
            )}
            <div className={cn("text-sm leading-relaxed", title && "mt-1")}>
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

Callout.displayName = "Callout";

export { Callout, calloutVariants };
