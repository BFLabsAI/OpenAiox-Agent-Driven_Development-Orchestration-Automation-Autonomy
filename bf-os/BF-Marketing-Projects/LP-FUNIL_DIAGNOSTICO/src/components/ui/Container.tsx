import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Container component for consistent page layouts
 * Max-width: 1200px (as per design system)
 * Responsive padding
 */

const containerVariants = cva(
  "mx-auto w-full", // Base styles
  {
    variants: {
      size: {
        sm: "max-w-[640px] px-4 md:px-6",
        md: "max-w-[768px] px-4 md:px-6",
        lg: "max-w-[1024px] px-4 md:px-8",
        xl: "max-w-[1200px] px-4 md:px-8", // Default container max-width
        "2xl": "max-w-[1400px] px-4 md:px-8",
        full: "max-w-full px-4 md:px-8",
        narrow: "max-w-[800px] px-4 md:px-8", // For forms and narrow content
      },
      padding: {
        none: "",
        sm: "py-4",
        md: "py-8",
        lg: "py-12",
        xl: "py-16",
        "2xl": "py-20",
      },
    },
    defaultVariants: {
      size: "xl",
      padding: "none",
    },
  }
);

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {
  /** HTML element to render */
  as?: "div" | "section" | "article" | "main" | "aside";
}

const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size, padding, as: Component = "div", ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(containerVariants({ size, padding, className }))}
        {...props}
      />
    );
  }
);

Container.displayName = "Container";

export { Container, containerVariants };
