import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, TrendingDown, Settings, Database, ArrowRight, Check } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';

export const PainSolutionMappingSection = () => {
    const [activePain, setActivePain] = useState(0);

    const painSolutions = [
        {
            icon: Search,
            pain: "FALTA DE RASTREIO",
            painDescription: "Eu nao sei de onde vem minhas vendas",
            solution: "RastreiaLead",
            benefits: [
                "Rastreia origem de cada lead (organico, pago, indicacao)",
                "Conecta com Google Ads, Meta Ads",
                "Mostra ROI real de cada canal",
                "Dashboard de atribuicao"
            ]
        },
        {
            icon: TrendingDown,
            pain: "CONVERSAO BAIXA",
            painDescription: "Tenho muitos leads, mas poucos viram clientes",
            solution: "AuditaLead com IA",
            benefits: [
                "IA analisa todas as conversas",
                "Identifica onde vendas esta perdendo",
                "Sugere scripts e intervencoes",
                "Treina time com gaps reais"
            ]
        },
        {
            icon: Settings,
            pain: "OPERACAO DESORGANIZADA",
            painDescription: "Cada vendedor faz do seu jeito",
            solution: "GerenciaLead",
            benefits: [
                "Pipeline visual e padronizado",
                "Processos de follow-up automaticos",
                "Visibilidade total para gestao",
                "Relatorios que voce realmente usa"
            ]
        },
        {
            icon: Database,
            pain: "BASE PARADA",
            painDescription: "Tenho milhares de leads parados no CRM",
            solution: "DisparaLead",
            benefits: [
                "Automacao de reativacao",
                "Sequencias inteligentes",
                "Segmentacao por comportamento",
                "Wake-up campaigns"
            ]
        }
    ];

    const scrollToForm = () => {
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="py-24 relative overflow-hidden bg-transparent">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                            Cada dor tem uma solucao.
                            <br />
                            <span className="text-primary-400">Voce nao precisa de tudo.</span>
                        </h2>
                        <p className="text-lg text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
                            Precisa do que resolve o seu problema.
                        </p>
                    </motion.div>
                </div>

                <div className="max-w-6xl mx-auto">
                    {/* Pain Selector */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {painSolutions.map((item, idx) => {
                            const Icon = item.icon;
                            return (
                                <motion.button
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    onClick={() => setActivePain(idx)}
                                    className={`p-4 rounded-xl border transition-all duration-300 text-left ${
                                        activePain === idx
                                            ? 'bg-primary-500/10 border-primary-500/40 text-white'
                                            : 'bg-white/[0.02] border-white/10 hover:border-white/20 text-gray-400'
                                    }`}
                                >
                                    <Icon className={`w-5 h-5 mb-2 ${activePain === idx ? 'text-primary-400' : ''}`} />
                                    <div className="text-xs font-bold uppercase tracking-wide">{item.pain}</div>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Solution Display */}
                    <motion.div
                        key={activePain}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <GlassCard variant="glow" className="p-8 md:p-10">
                            <div className="grid md:grid-cols-2 gap-8">
                                {/* Pain Side */}
                                <div>
                                    <div className="text-xs font-mono text-cta-orange mb-2">VOCE DISSE QUE SUA DOR E...</div>
                                    <h3 className="text-2xl font-bold text-white mb-2">
                                        {painSolutions[activePain].pain}
                                    </h3>
                                    <p className="text-gray-400 text-lg italic mb-6">
                                        "{painSolutions[activePain].painDescription}"
                                    </p>

                                    <div className="flex items-center gap-3 text-primary-400">
                                        <ArrowRight className="w-5 h-5" />
                                        <span className="font-medium">Solucao: {painSolutions[activePain].solution}</span>
                                    </div>
                                </div>

                                {/* Solution Side */}
                                <div className="bg-white/[0.02] rounded-xl p-6">
                                    <div className="text-xs font-mono text-primary-400 mb-4">O QUE VOCE GANHA</div>
                                    <ul className="space-y-3">
                                        {painSolutions[activePain].benefits.map((benefit, idx) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <Check className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
                                                <span className="text-gray-300 text-sm">{benefit}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <Button variant="primary" size="md" glow onClick={scrollToForm} className="w-full mt-6">
                                        Ver demo do {painSolutions[activePain].solution}
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>

                {/* Transition Quote */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="text-center mt-16"
                >
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                        "Voce nao vende tudo para todo mundo.
                        <br />
                        <span className="text-white">A gente nao faz isso tambem. Diagnostica a dor, prescreve a solucao."</span>
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
