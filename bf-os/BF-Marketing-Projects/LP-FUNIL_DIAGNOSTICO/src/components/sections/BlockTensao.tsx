"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section, Callout, Button } from "@/components/ui";
import { Users, Cpu, TrendingDown, TrendingUp } from "lucide-react";

export interface BlockTensaoProps {
  className?: string;
}

const limitacoesHumanas = [
  { text: "Pessoas erram. Sistema bem feito, nao." },
  { text: "Pessoas esquecem. Sistema registra tudo." },
  { text: "Pessoas ficam doentes. Sistema nao pede licenca medica." },
  { text: "Pessoas pedem aumento. Sistema nao." },
  { text: "Pessoas saem. Sistema fica." },
];

export function BlockTensao({ className }: BlockTensaoProps) {
  const scrollToForm = () => {
    const formSection = document.getElementById("diagnostico-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <Section background="white" padding="lg" className={cn("", className)}>
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            Escalar pessoas nao e escalar sistema.
          </h2>
          <p className="text-lg text-neutral-600">
            Vamos ser diretos sobre o que esta acontecendo.
          </p>
        </div>

        {/* Subtitle */}
        <p className="text-xl font-semibold text-neutral-900 mb-6 text-center">
          O modelo tradicional tem limitacoes humanas:
        </p>

        {/* Limitations List */}
        <div className="grid gap-4 mb-10">
          {limitacoesHumanas.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-4 rounded-lg bg-neutral-50 border border-neutral-200"
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-warning-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-warning-500" />
              </span>
              <p className="text-neutral-700">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Main Statement */}
        <div className="text-center mb-8">
          <p className="text-2xl font-bold text-neutral-900">
            Voce esta construindo{" "}
            <span className="text-cta-500">custo fixo</span>, nao escala.
          </p>
        </div>

        {/* Cost Comparison */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-neutral-50 rounded-xl p-6 border border-neutral-200">
            <div className="flex items-center gap-3 mb-4">
              <TrendingDown className="w-6 h-6 text-warning-500" />
              <h4 className="font-semibold text-neutral-900">
                O custo de continuar assim:
              </h4>
            </div>
            <p className="text-neutral-700">
              Enquanto voce adiciona pessoas para crescer, seu concorrente esta
              adicionando inteligencia.
            </p>
          </div>

          <div className="bg-primary-900 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <Cpu className="w-6 h-6 text-accent-500" />
              <h4 className="font-semibold">A diferenca:</h4>
            </div>
            <p className="text-primary-200">
              Em 2 anos, ele vai ter <strong className="text-white">margem</strong>.
            </p>
            <p className="text-primary-200 mt-2">
              Voce vai ter <strong className="text-cta-500">folha de pagamento</strong>.
            </p>
          </div>
        </div>

        {/* Callout */}
        <Callout variant="quote" className="text-lg">
          "Empresas que crescem apenas contratando estao construindo passivo
          disfarcado de ativo."
        </Callout>
      </div>
    </Section>
  );
}
