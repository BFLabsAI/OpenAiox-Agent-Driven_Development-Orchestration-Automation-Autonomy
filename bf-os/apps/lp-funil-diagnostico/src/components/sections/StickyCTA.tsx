"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { ArrowRight } from "lucide-react";

export interface StickyCTAProps {
  className?: string;
}

export function StickyCTA({ className }: StickyCTAProps) {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      // Show sticky CTA after scrolling 500px
      const scrollY = window.scrollY;
      const showThreshold = 500;

      // Check if we're near the form section (hide sticky when form is visible)
      const formSection = document.getElementById("diagnostico-form");
      let formVisible = false;

      if (formSection) {
        const formRect = formSection.getBoundingClientRect();
        formVisible = formRect.top < window.innerHeight && formRect.bottom > 0;
      }

      setIsVisible(scrollY > showThreshold && !formVisible);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Check initial state

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToForm = () => {
    const formSection = document.getElementById("diagnostico-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)]",
        "p-4",
        "transition-all duration-300 ease-out",
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-full opacity-0 pointer-events-none",
        "md:hidden", // Only show on mobile
        className
      )}
    >
      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={scrollToForm}
        className="group"
      >
        Quero Meu Diagnostico Gratuito
        <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
      </Button>
    </div>
  );
}
