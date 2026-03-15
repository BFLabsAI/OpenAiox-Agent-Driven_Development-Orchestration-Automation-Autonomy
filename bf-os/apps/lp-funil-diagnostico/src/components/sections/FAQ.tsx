"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section, Accordion } from "@/components/ui";

export interface FAQProps {
  className?: string;
}

const faqItems = [
  {
    question: '"IA nao e muito complexa para uma empresa do meu tamanho?"',
    answer:
      "Olha, complexidade e implementacao errada. IA bem feita e invisivel — voce nem percebe que ta la. Voce nao precisa entender o motor pra dirigir o carro, certo? O diagnostico serve exatamente pra descobrir o que faz sentido pro SEU tamanho. Nao vou te vender o que voce nao precisa.",
  },
  {
    question: '"Ja tentei automacao/CRM/bot e nao funcionou."',
    answer:
      "Eu entendo. Mas ferramenta isolada nao e sistema. Voce tentou instalar janelas sem construir a casa. IA e fundacao, nao decoracao. No diagnostico, eu te mostro a diferenca entre as duas coisas. Ai voce decide.",
  },
  {
    question: '"Nao tenho orcamento pra isso agora."',
    answer:
      "O diagnostico e gratuito. Voce so investe se fizer sentido. Mas me responde uma coisa: qual o custo de NAO fazer? Quanto voce vai perder nos proximos 6 meses mantendo o modelo atual? As vezes o mais caro e continuar como ta.",
  },
  {
    question: '"Nao vou ficar dependente de tecnologia?"',
    answer:
      "Voce JA e dependente — de pessoas que faltam, erram e pedem aumento. IA nao tira controle. Da controle. Sistema nao pede ferias, nao pede aumento, nao te trai. Pensa nisso.",
  },
  {
    question: '"Isso nao e mais uma promessa magica de tecnologia?"',
    answer:
      "Voce ja leu algo sobre mim aqui nessa pagina. Eu nao prometo milagre. Prometo trabalho duro e tecnologia aplicada. Diagnostico nao e proposta de venda. E clareza. Voce decide depois se quer avancar. Se nao fizer sentido, a gente encerra por ali. Sem pressao.",
  },
  {
    question: '"Meu negocio e muito especifico pra IA generica."',
    answer:
      "Por isso e diagnostico. Nao existe solucao generica comigo. Existe arquitetura sob medida. Primeiro eu entendo sua especificidade, depois a gente propoe. Se eu nao conseguir te ajudar, eu sou o primeiro a falar.",
  },
];

export function FAQ({ className }: FAQProps) {
  return (
    <Section background="white" padding="lg" className={cn("", className)}>
      <div className="max-w-3xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            Perguntas que voce provavelmente esta se fazendo
          </h2>
        </div>

        {/* FAQ Accordion */}
        <Accordion items={faqItems} />
      </div>
    </Section>
  );
}
