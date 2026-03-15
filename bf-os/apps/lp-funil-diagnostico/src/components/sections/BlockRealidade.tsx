"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section, Checklist } from "@/components/ui";

export interface BlockRealidadeProps {
  className?: string;
}

const checklistItems = [
  { text: "Cada novo cliente exige contratar mais uma pessoa" },
  { text: "Seu CRM tem dados que ninguem olha" },
  { text: "Follow-up depende de alguem lembrar" },
  { text: "WhatsApp comercial e uma bagunca" },
  { text: "Relatorios sao manuais e sempre atrasados" },
  { text: "Se fulano faltar, tudo para" },
];

export function BlockRealidade({ className }: BlockRealidadeProps) {
  return (
    <Section
      background="light"
      padding="lg"
      className={cn("", className)}
    >
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            Voce ja percebeu isso na sua empresa?
          </h2>
        </div>

        {/* Body Text */}
        <div className="prose prose-lg max-w-none text-neutral-700 mb-8">
          <p className="text-lg mb-6">
            Seu negocio funciona. Voce tem clientes, tem equipe, tem faturamento.
          </p>
          <p className="text-lg mb-8">
            Mas cada passo adiante{" "}
            <strong className="text-neutral-900">custa mais que o anterior.</strong>
          </p>
        </div>

        {/* Checklist Header */}
        <p className="text-lg font-semibold text-neutral-900 mb-6">
          Veja se isso soa familiar:
        </p>

        {/* Checklist */}
        <Checklist items={checklistItems} className="mb-8" />

        {/* Validation Text */}
        <div className="bg-white rounded-lg p-6 shadow-card border border-neutral-200">
          <p className="text-neutral-700 text-lg leading-relaxed">
            Voce nao e incompetente. Voce esta operando com um modelo que foi
            desenhado para 1990.
          </p>
          <p className="text-cta-500 font-bold text-xl mt-4">
            O problema e estrutural.
          </p>
        </div>
      </div>
    </Section>
  );
}
