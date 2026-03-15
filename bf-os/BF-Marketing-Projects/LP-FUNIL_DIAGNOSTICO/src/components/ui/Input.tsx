import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input component with label and error states
 * Based on BF Labs Design System
 *
 * States: default, focus, error
 */

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Label text */
  label?: string;
  /** Input name attribute */
  name: string;
  /** Error message */
  error?: string;
  /** Helper text shown below input */
  helperText?: string;
  /** Required field indicator */
  required?: boolean;
  /** Size variant */
  inputSize?: 'sm' | 'md' | 'lg';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      name,
      error,
      helperText,
      required = false,
      inputSize = 'md',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || name;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-11 text-base px-4",
      lg: "h-12 text-lg px-4",
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[#404059] mb-2"
          >
            {label}
            {required && <span className="text-[#EF4444] ml-1">*</span>}
          </label>
        )}
        <input
          type={type}
          id={inputId}
          name={name}
          ref={ref}
          className={cn(
            // Base styles
            "w-full rounded-lg border-2 bg-white",
            "transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]",
            "placeholder:text-[#737389]",
            // Focus state
            "focus:outline-none focus:border-[#0066FF] focus:ring-4 focus:ring-[#E6F0FF]",
            // Error state
            error
              ? "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#FEE2E2]"
              : "border-[#B5B5C4] hover:border-[#8C8CA3]",
            // Disabled state
            "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#F5F5F8]",
            // Size
            sizeClasses[inputSize],
            className
          )}
          aria-invalid={!!error}
          aria-describedby={
            error ? errorId : helperText ? helperId : undefined
          }
          required={required}
          {...props}
        />
        {error && (
          <p
            id={errorId}
            className="mt-1.5 text-sm text-[#EF4444]"
            role="alert"
          >
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-sm text-[#59596F]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
