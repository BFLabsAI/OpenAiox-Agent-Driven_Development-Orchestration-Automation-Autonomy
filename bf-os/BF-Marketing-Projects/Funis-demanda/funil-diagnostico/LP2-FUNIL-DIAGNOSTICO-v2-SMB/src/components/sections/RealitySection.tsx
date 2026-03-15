import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Database, Clock, MessageSquare, AlertCircle } from 'lucide-react';
import { InfiniteMovingCards } from '../ui/InfiniteMovingCards';

const testimonials = [
    {
        quote: 'Antes, precisávamos de 3 atendentes no WhatsApp para dar conta. Depois de implantar o sistema da BF Labs, um único atendente gerencia o dobro de clientes com muito mais qualidade.',
        name: 'Rafael Guimarães',
        title: 'Sócio-Diretor, Construtora RG',
        rating: 5,
    },
    {
        quote: 'A equipe de vendas parou de reclamar de follow-up perdido. O sistema faz o acompanhamento automático e os vendedores só entram em campo quando o lead já está quente. Nossa taxa de fechamento subiu 38%.',
        name: 'Camila Resende',
        title: 'Gerente Comercial, Grupo Apex',
        rating: 5,
    },
    {
        quote: 'Eu não acreditei quando vi a demo, mas depois de 60 dias os números falaram por si mesmos. Dobramos o volume de propostas sem contratar ninguém. A margem voltou a crescer.',
        name: 'Thiago Motta',
        title: 'CEO, Motta Distribuidora',
        rating: 5,
    },
    {
        quote: 'O diagnóstico gratuito foi honesto — eles identificaram os dois gargalos que estavam travando meu crescimento. A implementação foi rápida e já no segundo mês tivemos retorno sobre o investimento.',
        name: 'Beatriz Loureiro',
        title: 'Fundadora, Clínica Loureiro',
        rating: 5,
    },
    {
        quote: 'Nossa operação funcionava em planilhas e WhatsApp. Com o sistema integrado, acabou o caos. Cada lead tem histórico completo e nenhuma oportunidade cai no esquecimento.',
        name: 'Eduardo Pires',
        title: 'COO, AgriTech Cerrado',
        rating: 5,
    },
    {
        quote: 'O melhor investimento que fiz em 2024. Automatizamos a geração de relatórios que tomavam meio dia de trabalho. Hoje saem em minutos e minha equipe foca no que realmente importa.',
        name: 'Renata Drummond',
        title: 'Diretora de Operações, Rede Drummond',
        rating: 5,
    },
];

export const RealitySection = () => {
    const painPoints = [
        {
            icon: UserPlus,
            title: "Custo Fixo Linear",
            text: "Cada novo cliente exige contratar mais uma pessoa para crescer a operação. Seu crescimento é limitado pela capacidade de RH.",
            metric: "Margem comprimida",
        },
        {
            icon: Database,
            title: "Dados Sem Uso",
            text: "Seu CRM e sistemas têm informações valiosas que ninguém aproveita estrategicamente. Oportunidades de ouro são perdidas.",
            metric: "Dinheiro deixado na mesa",
        },
        {
            icon: Clock,
            title: "Follow-up Frágil",
            text: "O relacionamento e fechamento de vendas dependem da memória da equipe. Leads esquentes esfriam e concorrentes levam.",
            metric: "Vazamento de receita",
        },
        {
            icon: MessageSquare,
            title: "Caos de Processo",
            text: "O WhatsApp comercial é uma bagunça e ninguém sabe quem falou o quê. Informações se perdem e clientes ficam insatisfeitos.",
            metric: "Experiência ruim",
        },
    ];

    return (
        <section className="py-24 md:py-32 relative overflow-hidden bg-ink-900">

            {/* Background glow blobs */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-rose-600/[0.06] blur-[120px]" />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[400px] rounded-full bg-blue-600/[0.05] blur-[100px]" />
            </div>

            <div className="container mx-auto px-4 relative z-10">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/25 mb-7">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                            <span className="text-xs font-semibold text-rose-300 tracking-wider uppercase">Realidade do Mercado</span>
                        </div>

                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 text-white tracking-tight leading-[1.1]">
                            Você já percebeu isso
                            <br />
                            <span className="text-rose-400">na sua empresa?</span>
                        </h2>
                        <p className="text-base md:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
                            O modelo baseado em contratar mais pessoas para lidar com demanda comprime sua margem e não escala.
                        </p>
                    </motion.div>
                </div>

                {/* Pain point cards */}
                <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                    {painPoints.map((point, idx) => {
                        const Icon = point.icon;
                        const num = String(idx + 1).padStart(2, '0');
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 28 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                                className="group"
                            >
                                <div className="relative h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 flex flex-col transition-all duration-300 hover:border-rose-500/30 hover:bg-white/[0.05] hover:-translate-y-1 overflow-hidden">
                                    {/* Top accent line */}
                                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                                    {/* Index number */}
                                    <span className="absolute top-5 right-5 text-xs font-mono font-bold text-white/10 group-hover:text-rose-500/30 transition-colors duration-300">
                                        {num}
                                    </span>

                                    {/* Icon */}
                                    <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-5 group-hover:bg-rose-500/15 group-hover:border-rose-500/35 transition-all duration-300">
                                        <Icon className="w-5 h-5 text-rose-400" />
                                    </div>

                                    <h3 className="text-base font-bold text-white mb-3 leading-snug">{point.title}</h3>
                                    <p className="text-sm text-slate-400 leading-relaxed flex-grow">{point.text}</p>

                                    {/* Metric badge */}
                                    <div className="mt-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 self-start">
                                        <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                                        <span className="text-[11px] font-semibold text-rose-300">{point.metric}</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 flex flex-col items-center gap-5"
                >
                    <p className="text-slate-400 text-sm">
                        Se você se identificou com algum desses pontos, existe uma solução.
                    </p>
                    <button
                        onClick={() => document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' })}
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-semibold text-sm shadow-cta hover:shadow-cta-hover transition-all duration-200 active:scale-[0.98]"
                    >
                        Descubra sua solução personalizada
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </motion.div>

            </div>

            {/* ── Testimonials ticker ── */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="mt-24 pt-16 border-t border-white/[0.06]"
            >
                {/* Section label with lines */}
                <div className="flex items-center justify-center gap-4 mb-10 px-8">
                    <div className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-white/15" />
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 whitespace-nowrap">
                        O que nossos clientes dizem
                    </p>
                    <div className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-white/15" />
                </div>

                <InfiniteMovingCards
                    items={testimonials}
                    direction="left"
                    speed="slow"
                    pauseOnHover
                />
            </motion.div>

        </section>
    );
};
