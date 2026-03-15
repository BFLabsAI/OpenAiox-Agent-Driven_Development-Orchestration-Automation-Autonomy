import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Section component for page sections
 * Provides consistent vertical padding and background options
 */

const sectionVariants = cva("w-full", {
  variants: {
    background: {
      none: "",
      white: "bg-white",
      light: "bg-[#F5F5F8]",
      neutral: "bg-[#E5E5EC]",
      primary: "bg-[#0066FF]",
      dark: "bg-gradient-to-br from-[#000033] to-[#001F3F] text-white",
      accent: "bg-[#E6FFFA]",
      cta: "bg-[#FFF0E6]",
    },
    padding: {
      none: "",
      sm: "py-8 md:py-10",
      md: "py-12 md:py-16",
      lg: "py-16 md:py-20",
      xl: "py-20 md:py-24",
      "2xl": "py-24 md:py-32",
    },
  },
  defaultVariants: {
    background: "none",
    padding: "lg",
  },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  /** HTML element to render */
  as?: "section" | "div" | "article";
  /** ID for anchor navigation */
  id?: string;
}

const Section = React.forwardRef<HTMLDivElement, SectionProps>(
  ({ className, background, padding, as = "section", id, ...props }, ref) => {
    const Component = as;
    return (
      <Component
        ref={ref as React.Ref<HTMLDivElement>}
        id={id}
        className={cn(sectionVariants({ background, padding, className }))}
        {...props}
      />
    );
  }
);

Section.displayName = "Section";

export { Section, sectionVariants };
