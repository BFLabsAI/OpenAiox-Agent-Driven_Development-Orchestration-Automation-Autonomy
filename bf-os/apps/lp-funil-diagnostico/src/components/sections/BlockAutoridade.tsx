"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section } from "@/components/ui";
import {
  Check,
  X,
  Brain,
  Code,
  Database,
  BarChart3,
  MessageSquare,
  Zap,
  Calendar,
  FileText,
  TrendingUp,
} from "lucide-react";

export interface BlockAutoridadeProps {
  className?: string;
}

const oQueFaco = [
  { text: "Desenvolvo agentes de IA sob medida", icon: Brain },
  { text: "Crio softwares internos que realmente funcionam", icon: Code },
  { text: "Estruturo CRM com automacoes inteligentes", icon: Database },
  { text: "Integro dados e BI com analise preditiva", icon: BarChart3 },
];

const oQueNaoFaco = [
  { text: 'NAO vendo "chatbot generico"' },
  { text: "NAO prometo milagre em 7 dias" },
  { text: "NAO faco PowerPoint bonito sem entrega" },
  { text: 'NAO trabalho com "pacotes fechados"' },
  { text: 'NAO uso "tecnologues" pra impressionar' },
];

export function BlockAutoridade({ className }: BlockAutoridadeProps) {
  return (
    <Section background="white" padding="lg" className={cn("", className)}>
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            Eu vivi isso. Nao estou te vendendo teoria.
          </h2>
        </div>

        {/* Intro */}
        <div className="text-center mb-10">
          <p className="text-lg text-neutral-700">
            Olha, eu nao sou consultor que nunca pisou em operacao.
          </p>
          <p className="text-lg text-neutral-700 mt-2">
            Nao vou te mostrar case do Nubank ou da Uber porque isso nao e a sua
            realidade.
          </p>
        </div>

        {/* Story Section */}
        <div className="bg-gradient-to-br from-primary-900 to-primary-800 rounded-2xl p-8 md:p-10 text-white mb-12">
          <p className="text-lg font-semibold mb-6 text-accent-500">
            Deixa eu ser direto sobre quem sou:
          </p>

          <div className="space-y-4 text-primary-100 leading-relaxed">
            <p>
              Em 2018, eu estava sentado no aeroporto de Guarulhos. Deportado
              dos EUA. Com uma mala e nada mais.
            </p>

            <p>
              Tres anos antes, tinha partido com o "sonho americano". Voltei do
              jeito que ninguem quer voltar.
            </p>

            <p className="text-white font-semibold text-xl">
              Mas ali, no meio daquela merda toda, eu entendi uma coisa.
            </p>

            <p className="text-accent-500 font-bold text-xl">
              Eu nao tinha medo do fundo do poco. Porque eu ja conhecia o
              endereco.
            </p>
          </div>
        </div>

        {/* Minha história */}
        <div className="mb-12">
          <h3 className="text-xl font-bold text-neutral-900 mb-6">
            Minha historia
          </h3>

          <div className="space-y-4 text-neutral-700 leading-relaxed">
            <p>
              Ai comecei a HUB85. Do zero. Sem capital. Sem rede de contatos. Sem
              nada alem da filosofia que tinha desenvolvido na adversidade:{" "}
              <strong className="text-neutral-900">
                trabalhe duro + sempre seja mais inteligente
              </strong>
              .
            </p>

            <p>
              Em dois anos, cheguei a <strong className="text-neutral-900">R$200k/mes</strong>.{" "}
              25 funcionarios. 100 clientes.
            </p>

            <p className="text-cta-500 font-semibold">
              Ai fui traído por socios.
            </p>

            <p>
              Pessoas que prometeram lealdade e agiram com falsidade. Acordos
              quebrados nas minhas costas. Decisoes tomadas sem consulta.
            </p>

            <p>
              Eu tinha duas escolhas: manter a empresa e abrir mao dos meus
              valores, ou fechar tudo e recomecar.
            </p>

            <p className="text-primary-900 font-bold">
              Fechei a HUB85. Melhor morrer em pe do que viver de joelhos.
            </p>

            <p>
              Parei tudo que tinha construido porque meus principios nao eram
              negociaveis. "Sim e sim, nao e nao" — isso nao e frase de
              marketing. E como eu vivo.
            </p>
          </div>
        </div>

        {/* Por que isso importa */}
        <div className="bg-neutral-50 rounded-xl p-6 mb-12">
          <h3 className="text-xl font-bold text-neutral-900 mb-4">
            Por que isso importa pra voce?
          </h3>
          <p className="text-neutral-700 leading-relaxed">
            Porque eu nao sou um empresario que aprendeu tecnologia em livro.
            Sou alguem que <strong>construiu, perdeu, e reconstruiu mais forte</strong>.
          </p>
          <p className="text-neutral-700 leading-relaxed mt-3">
            Hoje, estou a frente do{" "}
            <strong className="text-primary-500">
              maior ecossistema B2B do Norte/Nordeste
            </strong>
            . Lidero a BF Labs. Desenvolvo sistemas com IA porque essa e a
            ferramenta que eu gostaria de ter tido quando estava no chao de
            fabrica.
          </p>
          <p className="text-neutral-900 font-semibold mt-3">
            Isso nao e storytelling. E vivencia.
          </p>
        </div>

        {/* O que eu faço / O que eu NÃO faço */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* O que eu faço */}
          <div className="bg-white rounded-xl p-6 shadow-card border border-neutral-200">
            <h4 className="text-lg font-bold text-neutral-900 mb-6 pb-3 border-b border-neutral-200">
              O que eu faco
            </h4>
            <ul className="space-y-4">
              {oQueFaco.map((item, index) => {
                const Icon = item.icon;
                return (
                  <li key={index} className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-success-500" />
                    </span>
                    <span className="text-neutral-700">{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* O que eu NÃO faço */}
          <div className="bg-neutral-900 rounded-xl p-6 text-white">
            <h4 className="text-lg font-bold mb-6 pb-3 border-b border-neutral-700">
              O que eu NAO faco
            </h4>
            <p className="text-neutral-400 text-sm mb-4">
              Pra economizar seu tempo e ser claro:
            </p>
            <ul className="space-y-3">
              {oQueNaoFaco.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <X className="w-5 h-5 text-cta-500 flex-shrink-0 mt-0.5" />
                  <span className="text-neutral-300">{item.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-accent-500 font-semibold">
              Sem garantias magicas. Com sangue no olho.
            </p>
            <p className="text-neutral-400 text-sm mt-2">
              Isso e BF Life. E assim que eu funciono.
            </p>
          </div>
        </div>

        {/* Prova Social */}
        <div className="text-center">
          <p className="text-sm text-neutral-500 uppercase tracking-wide mb-4">
            O que o mercado fala
          </p>
          <blockquote className="text-2xl md:text-3xl font-bold text-neutral-900 mb-8">
            "Bruno resolve o que ninguem resolve."
          </blockquote>

          {/* Testimonial Card */}
          <div className="bg-neutral-50 rounded-xl p-6 max-w-2xl mx-auto border-l-4 border-l-cta-500">
            <p className="text-neutral-700 italic mb-4">
              "A BF Labs entende que PME nao precisa de case do Nubank. Precisa
              de solucao que funciona no dia a dia."
            </p>
            <p className="text-neutral-500 text-sm">
              — Cliente, Empresa
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
