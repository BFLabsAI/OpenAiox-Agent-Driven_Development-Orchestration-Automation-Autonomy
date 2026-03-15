import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Select dropdown component with label
 * Based on BF Labs Design System
 */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Label text */
  label?: string;
  /** Select name attribute */
  name: string;
  /** Options array */
  options: SelectOption[];
  /** Placeholder text (shown as first disabled option) */
  placeholder?: string;
  /** Error message */
  error?: string;
  /** Helper text shown below select */
  helperText?: string;
  /** Required field indicator */
  required?: boolean;
  /** Size variant */
  selectSize?: 'sm' | 'md' | 'lg';
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      name,
      options,
      placeholder,
      error,
      helperText,
      required = false,
      selectSize = 'md',
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || name;
    const errorId = `${selectId}-error`;
    const helperId = `${selectId}-helper`;

    const sizeClasses = {
      sm: "h-9 text-sm px-3",
      md: "h-11 text-base px-4",
      lg: "h-12 text-lg px-4",
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-[#404059] mb-2"
          >
            {label}
            {required && <span className="text-[#EF4444] ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            id={selectId}
            name={name}
            ref={ref}
            className={cn(
              // Base styles
              "w-full rounded-lg border-2 bg-white appearance-none cursor-pointer",
              "transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]",
              // Focus state
              "focus:outline-none focus:border-[#0066FF] focus:ring-4 focus:ring-[#E6F0FF]",
              // Error state
              error
                ? "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#FEE2E2]"
                : "border-[#B5B5C4] hover:border-[#8C8CA3]",
              // Disabled state
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#F5F5F8]",
              // Size + padding for arrow
              sizeClasses[selectSize],
              "pr-10",
              className
            )}
            aria-invalid={!!error}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            required={required}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          {/* Custom dropdown arrow */}
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <svg
              className="h-5 w-5 text-[#59596F]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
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

Select.displayName = "Select";

export { Select };
