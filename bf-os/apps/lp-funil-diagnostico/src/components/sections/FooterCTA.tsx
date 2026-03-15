"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { ArrowRight } from "lucide-react";

export interface FooterCTAProps {
  className?: string;
}

export function FooterCTA({ className }: FooterCTAProps) {
  const scrollToForm = () => {
    const formSection = document.getElementById("diagnostico-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer
      className={cn(
        "bg-gradient-to-br from-primary-900 to-primary-800",
        "py-16 md:py-24",
        className
      )}
    >
      <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
        {/* Headline */}
        <h2 className="text-h2 md:text-h1 font-bold text-white mb-4">
          Bora descobrir onde IA pode levar sua operacao?
        </h2>

        {/* Subheadline */}
        <p className="text-lg md:text-xl text-primary-200 mb-8">
          30 minutos comigo. Sem compromisso. Voce so tem a ganhar.
        </p>

        {/* CTA Button */}
        <Button
          variant="primary"
          size="xl"
          onClick={scrollToForm}
          className="group"
        >
          Quero Meu Diagnostico
          <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
        </Button>

        {/* Closing Text */}
        <p className="mt-12 text-primary-400 text-sm">
          BF Labs - Eu construo tecnologia que funciona na economia real.
        </p>
      </div>
    </footer>
  );
}
