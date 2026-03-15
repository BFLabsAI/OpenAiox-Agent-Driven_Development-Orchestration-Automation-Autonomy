"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button, Container, TrustBadge } from "@/components/ui";
import { ArrowRight, Clock, Shield } from "lucide-react";

export interface HeroProps {
  className?: string;
}

export function Hero({ className }: HeroProps) {
  const scrollToForm = () => {
    const formSection = document.getElementById("diagnostico-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      className={cn(
        "relative min-h-[90vh] md:min-h-screen flex items-center",
        "bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900",
        "text-white overflow-hidden",
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] bg-accent-500/5 rounded-full blur-3xl" />
      </div>

      <Container className="relative z-10 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          {/* Pre-headline badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
            <span className="text-sm font-medium text-white/90">
              Diagnostico Gratuito de IA Aplicada
            </span>
          </div>

          {/* Main Headline */}
          <h1
            className="text-h1 md:text-display font-bold leading-tight mb-6 animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            Crescer nao deveria{" "}
            <span className="relative">
              <span className="relative z-10">doer tanto.</span>
              <span className="absolute bottom-2 left-0 w-full h-3 bg-cta-500/30 -rotate-1" />
            </span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl text-primary-200 max-w-2xl mx-auto mb-8 leading-relaxed animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            O problema nao e voce. E o modelo. Empresas que escalam contratando
            pessoas escalam custo.{" "}
            <span className="text-white font-semibold">
              Existe outro caminho.
            </span>
          </p>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 animate-slide-up"
            style={{ animationDelay: "0.3s" }}
          >
            <Button
              variant="primary"
              size="lg"
              onClick={scrollToForm}
              className="group"
            >
              Solicitar Diagnostico Gratuito
              <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>

          {/* Trust text */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-primary-300 animate-fade-in"
            style={{ animationDelay: "0.4s" }}
          >
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              30 minutos
            </span>
            <span className="hidden sm:inline">|</span>
            <span>Sem compromisso</span>
            <span className="hidden sm:inline">|</span>
            <span className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Voce so descobre
            </span>
          </div>
        </div>
      </Container>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-white/50 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}
