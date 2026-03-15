import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Logo Cloud component
 * Displays a responsive grid of logos (partners, clients, integrations)
 */

export interface LogoItem {
  /** Logo image URL */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** Optional link */
  href?: string;
  /** Optional custom width */
  width?: number;
}

export interface LogoCloudProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of logos */
  logos: LogoItem[];
  /** Number of columns on desktop */
  columns?: 2 | 3 | 4 | 5 | 6;
  /** Show grayscale effect */
  grayscale?: boolean;
  /** Section title */
  title?: string;
  /** Section subtitle */
  subtitle?: string;
}

const columnClasses: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
};

const LogoCloud = React.forwardRef<HTMLDivElement, LogoCloudProps>(
  (
    {
      className,
      logos,
      columns = 5,
      grayscale = true,
      title,
      subtitle,
      ...props
    },
    ref
  ) => {
    return (
      <div ref={ref} className={cn("py-8 md:py-12", className)} {...props}>
        {/* Section header */}
        {(title || subtitle) && (
          <div className="text-center mb-8 md:mb-12">
            {title && (
              <p className="text-sm font-medium text-[#59596F] uppercase tracking-wider mb-2">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="text-[#737389]">{subtitle}</p>
            )}
          </div>
        )}

        {/* Logo grid */}
        <div
          className={cn(
            "grid gap-6 md:gap-8 lg:gap-12 items-center justify-items-center",
            columnClasses[columns]
          )}
        >
          {logos.map((logo, index) => {
            const LogoElement = logo.href ? "a" : "div";

            return (
              <LogoElement
                key={index}
                {...(logo.href ? {
                  href: logo.href,
                  target: "_blank",
                  rel: "noopener noreferrer"
                } : {})}
                className={cn(
                  "flex items-center justify-center",
                  "transition-all duration-300",
                  grayscale && "opacity-60 grayscale hover:opacity-100 hover:grayscale-0"
                )}
              >
                <img
                  src={logo.src}
                  alt={logo.alt}
                  className="max-h-8 md:max-h-10 w-auto object-contain"
                  style={logo.width ? { maxWidth: logo.width } : undefined}
                  loading="lazy"
                />
              </LogoElement>
            );
          })}
        </div>
      </div>
    );
  }
);

LogoCloud.displayName = "LogoCloud";

export { LogoCloud };
