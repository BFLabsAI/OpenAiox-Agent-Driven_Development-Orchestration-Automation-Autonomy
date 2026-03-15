import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Accordion component for FAQ sections
 * Animated expand/collapse functionality
 */

export interface AccordionItem {
  /** Question text */
  question: string;
  /** Answer content (can be string or React node) */
  answer: React.ReactNode;
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of accordion items */
  items: AccordionItem[];
  /** Allow multiple items to be open at once */
  allowMultiple?: boolean;
  /** Default open items (by index) */
  defaultOpen?: number[];
}

export function Accordion({
  className,
  items,
  allowMultiple = false,
  defaultOpen = [],
  ...props
}: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<Set<number>>(
    new Set(defaultOpen)
  );

  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        if (!allowMultiple) {
          newSet.clear();
        }
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <div
      className={cn("max-w-3xl mx-auto", className)}
      {...props}
    >
      {items.map((item, index) => {
        const isOpen = openItems.has(index);

        return (
          <div
            key={index}
            className="border-b border-[#E5E5EC] last:border-b-0"
          >
            <button
              type="button"
              onClick={() => toggleItem(index)}
              className={cn(
                "w-full flex justify-between items-center",
                "py-4 md:py-5 px-0 md:px-2",
                "text-left font-semibold text-[#2D2D44]",
                "transition-colors duration-200",
                "hover:text-[#0066FF]",
                "focus:outline-none focus-visible:text-[#0066FF]"
              )}
              aria-expanded={isOpen}
              aria-controls={`accordion-content-${index}`}
            >
              <span className="text-base md:text-lg pr-4">{item.question}</span>
              <span
                className={cn(
                  "flex-shrink-0 w-5 h-5 text-[#59596F] transition-transform duration-300",
                  isOpen && "rotate-180"
                )}
                aria-hidden="true"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </span>
            </button>
            <div
              id={`accordion-content-${index}`}
              role="region"
              className={cn(
                "overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
                isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <div
                className={cn(
                  "pb-4 md:pb-5 px-0 md:px-2",
                  "text-[#59596F] leading-relaxed text-base"
                )}
              >
                {typeof item.answer === "string" ? (
                  <p>{item.answer}</p>
                ) : (
                  item.answer
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

Accordion.displayName = "Accordion";
