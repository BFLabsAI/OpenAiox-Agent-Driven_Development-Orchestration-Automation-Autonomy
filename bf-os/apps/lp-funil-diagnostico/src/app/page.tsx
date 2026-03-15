"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

/* ═══════════════════════════════
   SVG Icons (Neon Bloom Style)
   ═══════════════════════════════ */
const ShieldIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#F1F8FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px #53B3FF)" }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </svg>
);

const CloudIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#F1F8FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px #53B3FF)" }}>
    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
  </svg>
);

const LightningIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#F1F8FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px #53B3FF)" }}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const GraphIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#F1F8FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px #53B3FF)" }}>
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-5 h-5 text-[#53B3FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
);

const XIcon = () => (
  <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
);

const ArrowRight = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
);

const ChevDown = () => (
  <svg className="w-5 h-5 text-[#53B3FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
);

/* ═══════════════════════════════
   Components
   ═══════════════════════════════ */
const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    {/* 3D Abstract Background */}
    <div className="absolute inset-0 z-0">
      <Image
        src="/images/hero-3d-glass.png"
        alt="Abstract 3D Glass Background"
        fill
        className="object-cover opacity-80"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1A3F]/90 via-[#0A1A3F]/50 to-[#0A1A3F] z-10" />
    </div>

    <div className="relative z-20 max-w-4xl mx-auto px-6 text-center">
      <div className="mb-8 flex justify-center">
        <Image
          src="/images/white-font-logo.png"
          alt="BF Labs"
          width={220}
          height={66}
          className="h-auto w-[160px] sm:w-[220px]"
          priority
        />
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-[1.1]">
        Crescer não deveria{" "}
        <span className="bg-gradient-to-r from-[#53B3FF] to-[#197BEE] bg-clip-text text-transparent">doer tanto.</span>
      </h1>

      <p className="text-[#A1D8FF] text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed opacity-90">
        O problema não é você. É o modelo. Empresas que escalam contratando pessoas escalam custo. <strong className="text-white">Existe outro caminho.</strong>
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <a href="#diagnostico" className="px-8 py-4 rounded-full bg-[#197BEE] text-white font-bold text-lg hover:shadow-[0_0_30px_#197BEE] transition-all duration-300 flex items-center justify-center gap-2 transform hover:-translate-y-1">
          Solicitar Diagnóstico Gratuito <ArrowRight />
        </a>
        <div className="flex items-center justify-center gap-2 text-sm text-[#A1D8FF]/60 px-4">
          <span>⏱ 30 min</span><span>•</span><span>Sem compromisso</span>
        </div>
      </div>
    </div>
  </section>
);

const RealityBlock = () => (
  <section className="py-24 px-6 bg-[#0A1A3F] relative">
    <div className="max-w-4xl mx-auto text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-12">Você já percebeu isso na sua empresa?</h2>

      <div className="grid md:grid-cols-2 gap-6 text-left">
        {[
          "Cada novo cliente exige contratar mais uma pessoa",
          "Seu CRM tem dados que ninguém olha",
          "Follow-up depende de alguém lembrar",
          "WhatsApp comercial é uma bagunça",
          "Relatórios são manuais e sempre atrasados",
          "Se fulano faltar, tudo para"
        ].map((item, i) => (
          <div key={i} className="glass-panel p-6 rounded-xl flex items-start gap-4 hover:border-[#53B3FF]/40 transition-colors">
            <div className="mt-1"><XIcon /></div>
            <p className="text-[#A1D8FF] font-medium">{item}</p>
          </div>
        ))}
      </div>

      <p className="mt-12 text-[#A1D8FF]/70 text-lg max-w-2xl mx-auto">
        Você não é incompetente. Você está operando com um modelo que foi desenhado para 1990. <strong className="text-[#53B3FF]">O problema é estrutural.</strong>
      </p>
    </div>
  </section>
);

const SolutionBlock = () => (
  <section className="py-24 px-6 bg-[#050E24] border-y border-[#1D2A68]">
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">IA não é ferramenta. É camada de inteligência.</h2>
        <p className="text-[#A1D8FF] max-w-2xl mx-auto">
          Esqueça o "chatbot". IA bem aplicada é uma camada invisível que fica sobre toda sua operação.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[600px] grid grid-cols-3 gap-4 mb-4 text-sm font-bold text-[#A1D8FF]/50 uppercase tracking-widest px-6">
          <div>Função</div>
          <div>Sem IA (Tradicional)</div>
          <div>Com IA (BF Labs)</div>
        </div>

        <div className="space-y-4 min-w-[600px]">
          {[
            { func: "Qualificar leads", old: "SDR manual, lento, inconsistente", new: "Automático, 24h, critérios consistentes" },
            { func: "Follow-up", old: "Depende de pessoa lembrar", new: "Sistema executa, nunca esquece" },
            { func: "Análise de dados", old: "Relatórios manuais atrasados", new: "Insights em tempo real" },
            { func: "Previsão", old: "Reativo, quando já era", new: "Preditivo, antes de acontecer" },
          ].map((row, i) => (
            <div key={i} className="grid grid-cols-3 gap-4 p-6 glass-panel rounded-xl items-center hover:bg-[#1D2A68]/40 transition-colors">
              <div className="font-bold text-white flex items-center gap-3">
                {i === 0 ? <ShieldIcon /> : i === 1 ? <LightningIcon /> : i === 2 ? <GraphIcon /> : <CloudIcon />}
                {row.func}
              </div>
              <div className="text-[#A1D8FF]/60 flex items-center gap-2"><XIcon /> {row.old}</div>
              <div className="text-[#53B3FF] font-semibold flex items-center gap-2"><CheckIcon /> {row.new}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const AuthorityBlock = () => (
  <section className="py-24 px-6 bg-[#0A1A3F] relative overflow-hidden">
    <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
      <div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
          Eu vivi isso. Não estou te vendendo <span className="text-[#53B3FF]">teoria</span>.
        </h2>
        <div className="space-y-4 text-[#A1D8FF] leading-relaxed">
          <p>Não sou consultor de palco. Em 2018, fui deportado dos EUA. Voltei com uma mala e nada mais.</p>
          <p>Construí a HUB85 do zero até R$200k/mês. Depois fui traído por sócios e fechei tudo. <strong className="text-white">Melhor morrer em pé do que viver de joelhos.</strong></p>
          <p>Hoje lidero a BF Labs e o maior ecossistema B2B do Norte/Nordeste. Desenvolvo sistemas porque sei o que é estar no chão de fábrica.</p>
          <div className="p-4 glass-panel rounded-lg border-l-4 border-[#53B3FF] mt-6">
            <p className="text-white italic">"Você não contrata IA. Você constrói com IA."</p>
          </div>
        </div>
      </div>
      <div className="glass-panel p-8 rounded-2xl relative">
        <div className="absolute -top-4 -right-4 w-20 h-20 bg-[#197BEE] rounded-full blur-3xl opacity-50 animate-pulse-glow"></div>
        <h3 className="text-xl font-bold text-white mb-6">O que eu NÃO faço:</h3>
        <ul className="space-y-4">
          {[
            "NÃO vendo 'chatbot genérico'",
            "NÃO prometo milagre em 7 dias",
            "NÃO faço PowerPoint sem entrega",
            "NÃO uso 'tecnologuês' pra impressionar"
          ].map((item, i) => (
            <li key={i} className="flex items-center gap-3 text-[#A1D8FF]">
              <XIcon /> {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

const DiagnosticForm = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // Add logic here to send data (future integration)
  };

  return (
    <div id="diagnostico" className="glass-panel p-8 md:p-10 rounded-2xl relative overflow-hidden">
      {submitted ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-[#53B3FF]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckIcon />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Solicitação Recebida!</h3>
          <p className="text-[#A1D8FF]">Entraremos em contato em até 24h.</p>
        </div>
      ) : (
        <>
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-2">Solicite seu Diagnóstico Gratuito</h3>
            <p className="text-[#A1D8FF]/70 text-sm">30 minutos. Sem compromisso. Resposta em até 24h.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#A1D8FF] mb-1.5">Seu nome</label>
              <input required type="text" className="w-full bg-[#0A1A3F]/50 border border-[#1D2A68] rounded-lg px-4 py-3 text-white focus:border-[#53B3FF] focus:outline-none transition-colors" placeholder="Nome completo" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A1D8FF] mb-1.5">WhatsApp (vamos te contatar por aqui)</label>
              <input required type="tel" className="w-full bg-[#0A1A3F]/50 border border-[#1D2A68] rounded-lg px-4 py-3 text-white focus:border-[#53B3FF] focus:outline-none transition-colors" placeholder="(00) 00000-0000" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A1D8FF] mb-1.5">Seu melhor e-mail</label>
              <input required type="email" className="w-full bg-[#0A1A3F]/50 border border-[#1D2A68] rounded-lg px-4 py-3 text-white focus:border-[#53B3FF] focus:outline-none transition-colors" placeholder="seu@email.com" />
            </div>

            <button type="submit" className="w-full py-4 rounded-full bg-[#197BEE] text-white font-bold text-lg hover:shadow-[0_0_20px_#197BEE] transition-all transform hover:-translate-y-1 mt-4">
              Quero Meu Diagnóstico
            </button>

            <p className="text-center text-xs text-[#A1D8FF]/40 mt-4 flex items-center justify-center gap-2">
              🔒 Seus dados estão seguros. Não enviamos spam.
            </p>
          </form>
        </>
      )}
    </div>
  );
};

const CTASection = () => (
  <section className="py-24 px-6 bg-[#050E24]">
    <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
      <div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
          Vamos conversar? <br />
          <span className="text-[#53B3FF]">30 minutos. Sem compromisso.</span>
        </h2>
        <p className="text-[#A1D8FF] mb-8 text-lg">
          Olha, antes de falar em projeto ou investimento, eu quero fazer um diagnóstico. Sem vendedor pressionando. Sou eu quem vai te atender.
        </p>

        <div className="space-y-4 mb-8">
          {[
            "Mapeamento da dependência humana na operação",
            "Identificação de gargalos tecnológicos",
            "Onde IA gera impacto no SEU caso específico",
            "Priorização por impacto/esforço"
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-[#53B3FF]/20 flex items-center justify-center text-[#53B3FF] text-xs font-bold">✓</div>
              <span className="text-white">{item}</span>
            </div>
          ))}
        </div>

        <div className="p-4 bg-[#197BEE]/10 border border-[#197BEE]/30 rounded-lg inline-block">
          <p className="text-[#53B3FF] text-sm font-semibold">⚠️ Capacidade de atendimento limitada. Priorizamos qualidade.</p>
        </div>
      </div>

      <DiagnosticForm />
    </div>
  </section>
);

const FAQ = () => {
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    { q: "IA não é muito complexa para uma empresa do meu tamanho?", a: "Complexidade é implementação errada. IA bem feita é invisível. O diagnóstico serve exatamente pra descobrir o que faz sentido pro SEU tamanho." },
    { q: "Já tentei automação e não funcionou.", a: "Ferramenta isolada não é sistema. Você tentou instalar janelas sem construir a casa. IA é fundação, não decoração." },
    { q: "Não tenho orçamento pra isso agora.", a: "O diagnóstico é gratuito. Mas qual o custo de NÃO fazer? Quanto você vai perder nos próximos 6 meses mantendo o modelo atual?" },
    { q: "Não vou ficar dependente de tecnologia?", a: "Você JÁ é dependente — de pessoas que faltam e erram. Sistema não pede férias, não pede aumento e dá controle total." },
  ];

  return (
    <section className="py-24 px-6 bg-[#0A1A3F]">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Perguntas que você provavelmente está se fazendo</h2>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="glass-panel rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left font-bold text-white hover:text-[#53B3FF] transition-colors"
              >
                {f.q}
                <span className={`transform transition-transform ${open === i ? 'rotate-180' : ''}`}><ChevDown /></span>
              </button>
              <div className={`px-6 pb-6 text-[#A1D8FF] leading-relaxed ${open === i ? 'block' : 'hidden'}`}>
                {f.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-[#050E24] py-16 px-6 border-t border-[#1D2A68] text-center">
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex justify-center">
        <Image
          src="/images/blue-font-logo.png"
          alt="BF Labs"
          width={200}
          height={60}
          className="h-auto w-[150px] sm:w-[200px]"
        />
      </div>

      <h2 className="text-3xl font-bold text-white mb-4">Bora descobrir onde IA pode levar sua operação?</h2>
      <p className="text-[#A1D8FF] mb-8">30 minutos comigo. Sem compromisso. Você só tem a ganhar.</p>

      <a href="#diagnostico" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#197BEE] text-white font-bold text-lg hover:shadow-[0_0_20px_#197BEE] transition-all">
        Quero Meu Diagnóstico <ArrowRight />
      </a>

      <div className="mt-16 pt-8 border-t border-[#1D2A68]/50 text-[#A1D8FF]/40 text-sm">
        <p>BF Labs - Eu construo tecnologia que funciona na economia real.</p>
        <p className="mt-2">© 2026 BF Labs. Todos os direitos reservados.</p>
      </div>
    </div>
  </footer>
);

export default function Home() {
  return (
    <main className="bg-[#0A1A3F] min-h-screen text-[#A1D8FF]">
      <HeroSection />
      <RealityBlock />
      <SolutionBlock />
      <AuthorityBlock />
      <CTASection />
      <FAQ />
      <Footer />
    </main>
  );
}
