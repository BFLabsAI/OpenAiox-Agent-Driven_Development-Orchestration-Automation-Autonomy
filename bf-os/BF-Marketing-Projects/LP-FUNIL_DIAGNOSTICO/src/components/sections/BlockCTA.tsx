"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Section, Button, Input, Select, TrustBadge } from "@/components/ui";
import {
  ArrowRight,
  Users,
  Gauge,
  Zap,
  TrendingUp,
  DollarSign,
  Target,
  FileText,
  ListChecks,
  Sparkles,
  AlertCircle,
} from "lucide-react";

export interface BlockCTAProps {
  className?: string;
}

const beneficiosDiagnostico = [
  { text: "Nivel de dependencia humana da sua operacao", icon: Users },
  { text: "Maturidade tecnologica atual", icon: Gauge },
  { text: "Pontos de automacao possivel imediata", icon: Zap },
  { text: "Onde IA gera impacto no SEU caso especifico", icon: Target },
  { text: "Onde IA reduz custo e aumenta margem", icon: DollarSign },
  { text: "Onde IA gera previsibilidade no seu negocio", icon: TrendingUp },
];

const documentoRecebido = [
  { text: "Diagnostico da sua operacao atual", icon: FileText },
  { text: "Oportunidades que eu identifiquei", icon: Sparkles },
  { text: "Priorizacao por impacto/esforco", icon: ListChecks },
  { text: "Proximos passos claros", icon: ArrowRight },
];

const faturamentoOptions = [
  { value: "50-100", label: "R$50k - R$100k/mes" },
  { value: "100-500", label: "R$100k - R$500k/mes" },
  { value: "500-1m", label: "R$500k - R$1M/mes" },
  { value: "1m+", label: "R$1M+/mes" },
];

const dorOptions = [
  { value: "crescimento", label: "Crescimento travado" },
  { value: "previsibilidade", label: "Falta de previsibilidade" },
  { value: "operacao", label: "Operacao caotica" },
  { value: "dependencia", label: "Dependencia de pessoas" },
  { value: "custos", label: "Custos crescendo mais que receita" },
];

export function BlockCTA({ className }: BlockCTAProps) {
  const [formData, setFormData] = React.useState({
    nome: "",
    email: "",
    whatsapp: "",
    faturamento: "",
    dor: "",
  });

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simular envio do formulário
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Section
      background="light"
      padding="lg"
      id="diagnostico-form"
      className={cn("scroll-mt-20", className)}
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-h2 md:text-h1 font-bold text-neutral-900 mb-4">
            Vamos conversar?{" "}
            <span className="text-primary-500">30 minutos. Sem compromisso.</span>
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Olha, antes de falar em projeto, proposta ou investimento, eu quero
            fazer uma coisa diferente com voce.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left Column - Benefits */}
          <div>
            <div className="bg-white rounded-xl p-6 shadow-card border border-neutral-200 mb-8">
              <h3 className="text-xl font-bold text-neutral-900 mb-2 flex items-center gap-2">
                <span className="w-10 h-10 rounded-full bg-cta-500 text-white flex items-center justify-center text-lg">
                  1
                </span>
                Um diagnostico.
              </h3>
              <p className="text-neutral-600">
                Sem vendedor pressionando. Sem "hora de fechar".{" "}
                <strong className="text-neutral-900">
                  Sou eu quem vai te atender.
                </strong>
              </p>
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-bold text-neutral-900 mb-4">
                O que voce recebe no diagnostico
              </h4>
              <p className="text-neutral-600 mb-6">
                Em uma conversa de 30 minutos, eu vou mapear com voce:
              </p>
              <ul className="space-y-3">
                {beneficiosDiagnostico.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <li key={index} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5 text-primary-500" />
                      </span>
                      <span className="text-neutral-700">{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mb-8">
              <h4 className="text-lg font-bold text-neutral-900 mb-4">
                O que acontece depois
              </h4>
              <p className="text-neutral-600 mb-4">
                Voce recebe um documento com:
              </p>
              <ul className="space-y-2">
                {documentoRecebido.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <li key={index} className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-accent-500" />
                      <span className="text-neutral-700">{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="bg-primary-900 rounded-xl p-6 text-white">
              <p className="text-xl font-bold mb-2">Ai voce decide.</p>
              <p className="text-primary-200 mb-4">
                Se fizer sentido, a gente conversa sobre arquitetura
                personalizada.
              </p>
              <p className="text-primary-200">
                Se nao fizer, voce sai com clareza que nao tinha antes. Sem
                ressentimentos.
              </p>
              <p className="text-accent-500 font-semibold mt-4">
                Eu ganho quando voce ganha. Se nao for pra te ajudar, eu nao
                quero seu dinheiro.
              </p>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:sticky lg:top-8">
            <div className="bg-white rounded-xl p-6 md:p-8 shadow-xl border border-neutral-200">
              {!isSubmitted ? (
                <>
                  <h3 className="text-xl font-bold text-neutral-900 text-center mb-2">
                    Solicite seu diagnostico gratuito
                  </h3>
                  <p className="text-sm text-neutral-500 text-center mb-6">
                    30 minutos. Sem compromisso. Resposta em ate 24h.
                  </p>

                  <form onSubmit={handleSubmit}>
                    <Input
                      label="Seu nome"
                      name="nome"
                      placeholder="Como posso te chamar?"
                      value={formData.nome}
                      onChange={handleChange}
                      required
                    />

                    <Input
                      label="WhatsApp"
                      name="whatsapp"
                      type="tel"
                      placeholder="(00) 00000-0000"
                      helperText="Vamos te contatar por aqui"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      required
                    />

                    <Input
                      label="Seu melhor e-mail"
                      name="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />

                    <Select
                      label="Faturamento mensal"
                      name="faturamento"
                      options={faturamentoOptions}
                      placeholder="Selecione uma faixa"
                      value={formData.faturamento}
                      onChange={handleChange}
                      required
                    />

                    <Select
                      label="Maior dor atual"
                      name="dor"
                      options={dorOptions}
                      placeholder="Qual seu maior desafio?"
                      value={formData.dor}
                      onChange={handleChange}
                      required
                    />

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      fullWidth
                      disabled={isSubmitting}
                      className="mt-4"
                    >
                      {isSubmitting ? (
                        "Enviando..."
                      ) : (
                        <>
                          Quero Meu Diagnostico Gratuito
                          <ArrowRight className="ml-2 w-5 h-5" />
                        </>
                      )}
                    </Button>
                  </form>

                  <p className="text-sm text-neutral-500 text-center mt-4 flex items-center justify-center gap-2">
                    <span className="w-4 h-4">🔒</span>
                    Seus dados estao seguros. Nao enviamos spam.
                  </p>

                  <div className="flex flex-wrap justify-center gap-3 mt-6">
                    <TrustBadge text="Sem compromisso" variant="success" />
                    <TrustBadge text="30 minutos" variant="success" />
                    <TrustBadge text="Dados protegidos" variant="success" />
                    <TrustBadge text="WhatsApp direto" variant="success" />
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-success-100 flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-success-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-4">
                    Recebemos sua solicitacao!
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    Em ate 24h uteis, nossa equipe vai entrar em contato para
                    agendar seu diagnostico.
                  </p>
                  <p className="text-neutral-600">
                    Enquanto isso, prepare suas duvidas. Vamos aproveitar cada
                    minuto.
                  </p>
                </div>
              )}
            </div>

            {/* Urgency */}
            <div className="mt-6 flex items-center justify-center gap-2 text-cta-500">
              <AlertCircle className="w-5 h-5" />
              <p className="text-sm font-medium">
                Vagas limitadas por mes. Sem compromisso. Voce so tem a ganhar.
              </p>
            </div>

            {/* Urgency ethical */}
            <p className="text-xs text-neutral-500 text-center mt-3">
              Capacidade de atendimento limitada. Priorizamos qualidade sobre
              quantidade.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
