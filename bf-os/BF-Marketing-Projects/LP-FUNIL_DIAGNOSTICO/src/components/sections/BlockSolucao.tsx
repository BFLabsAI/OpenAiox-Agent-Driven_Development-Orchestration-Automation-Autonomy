"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section, Callout } from "@/components/ui";
import { Check, X, Zap, Brain, BarChart3, Target, Link2 } from "lucide-react";

export interface BlockSolucaoProps {
  className?: string;
}

const comparisonData = [
  {
    funcao: "Qualificar leads",
    semIA: "SDR manual, lento, inconsistente",
    comIA: "Automatico, 24h, criterios consistentes",
    icon: Target,
  },
  {
    funcao: "Follow-up",
    semIA: "Depende de pessoa lembrar",
    comIA: "Sistema executa, nunca esquece",
    icon: Zap,
  },
  {
    funcao: "Analise de dados",
    semIA: "Relatorios manuais semanais",
    comIA: "Insights em tempo real",
    icon: BarChart3,
  },
  {
    funcao: "Previsao de gargalos",
    semIA: "Reativo, quando ja era",
    comIA: "Preditivo, antes de acontecer",
    icon: Brain,
  },
  {
    funcao: "Integracao de sistemas",
    semIA: "Dados espalhados",
    comIA: "Tudo conversa automaticamente",
    icon: Link2,
  },
];

export function BlockSolucao({ className }: BlockSolucaoProps) {
  return (
    <Section background="light" padding="lg" className={cn("", className)}>
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            IA nao e ferramenta.{" "}
            <span className="text-primary-500">E camada de inteligencia.</span>
          </h2>
        </div>

        {/* Intro Text */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-lg text-neutral-700 mb-6">
            Esqueca o que voce ouviu sobre "chatbot" e "automacao magica".
          </p>
          <p className="text-lg text-neutral-700">
            IA bem aplicada nao e mais um software para instalar. E uma{" "}
            <strong className="text-neutral-900">
              camada de inteligencia
            </strong>{" "}
            que fica sobre toda sua operacao.
          </p>
        </div>

        {/* Comparison Table - Desktop */}
        <div className="hidden md:block mb-12 overflow-x-auto">
          <table className="w-full bg-white rounded-xl shadow-card overflow-hidden">
            <thead>
              <tr className="bg-primary-900 text-white">
                <th className="px-6 py-4 text-left font-semibold">Funcao</th>
                <th className="px-6 py-4 text-left font-semibold">
                  <span className="flex items-center gap-2">
                    <X className="w-5 h-5 text-neutral-400" />
                    Sem IA
                  </span>
                </th>
                <th className="px-6 py-4 text-left font-semibold">
                  <span className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-accent-500" />
                    Com IA
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, index) => {
                const Icon = row.icon;
                return (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? "bg-neutral-50" : "bg-white"}
                  >
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-3 font-medium text-neutral-900">
                        <Icon className="w-5 h-5 text-primary-500" />
                        {row.funcao}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{row.semIA}</td>
                    <td className="px-6 py-4 text-neutral-800 font-medium">
                      {row.comIA}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Comparison Cards - Mobile */}
        <div className="md:hidden space-y-4 mb-12">
          {comparisonData.map((row, index) => {
            const Icon = row.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow-card p-5 border border-neutral-200"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary-500" />
                  </span>
                  <h4 className="font-semibold text-neutral-900">{row.funcao}</h4>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <X className="w-5 h-5 text-neutral-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs text-neutral-500 uppercase tracking-wide">
                        Sem IA
                      </span>
                      <p className="text-neutral-600">{row.semIA}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs text-neutral-500 uppercase tracking-wide">
                        Com IA
                      </span>
                      <p className="text-neutral-800 font-medium">{row.comIA}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlight Box */}
        <div className="bg-primary-900 rounded-xl p-8 text-white text-center mb-10">
          <p className="text-xl font-semibold mb-2">
            IA bem implementada e invisivel.
          </p>
          <p className="text-primary-200">
            Voce nao precisa entender o motor para dirigir o carro.
          </p>
          <p className="text-accent-500 font-medium mt-4">
            Voce precisa de resultado. A tecnologia e meio, nao fim.
          </p>
        </div>

        {/* Callout */}
        <Callout variant="info" className="text-lg text-center">
          "Voce nao contrata IA. Voce <strong>constroi</strong> com IA."
        </Callout>
      </div>
    </Section>
  );
}
