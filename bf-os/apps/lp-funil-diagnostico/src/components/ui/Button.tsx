import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button component variants using CVA (Class Variance Authority)
 * Based on BF Labs Design System
 *
 * Primary CTA uses Orange (#FF6B00) for high conversion
 * Secondary uses outline style with Blue (#0066FF)
 */

const buttonVariants = cva(
  // Base styles
  cn(
    "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-semibold",
    "transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed"
  ),
  {
    variants: {
      variant: {
        primary: cn(
          "bg-[#FF6B00] text-white",
          "shadow-[0_4px_14px_0_rgba(255,107,0,0.39)]",
          "hover:bg-[#CC5500] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(255,107,0,0.45)]",
          "active:translate-y-0 active:bg-[#E65C00]"
        ),
        secondary: cn(
          "bg-transparent text-[#0066FF]",
          "border-2 border-[#0066FF]",
          "hover:bg-[#E6F0FF]"
        ),
        outline: cn(
          "bg-transparent text-[#1A1A2E]",
          "border-2 border-[#B5B5C4]",
          "hover:border-[#0066FF] hover:text-[#0066FF]"
        ),
        ghost: cn(
          "bg-transparent text-[#0066FF]",
          "hover:bg-[#E6F0FF]"
        ),
        accent: cn(
          "bg-[#40E0D0] text-[#000033]",
          "hover:bg-[#2DC4B5]"
        ),
        destructive: cn(
          "bg-[#EF4444] text-white",
          "hover:bg-[#DC2626]"
        ),
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-base",
        lg: "h-12 px-8 text-lg",
        xl: "h-14 px-10 text-lg",
        icon: "h-10 w-10",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as child component (for Next.js Link, etc.) */
  asChild?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon */
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      asChild = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        ref={ref}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Carregando...
          </>
        ) : (
          <>
            {leftIcon && <span className="mr-2">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
