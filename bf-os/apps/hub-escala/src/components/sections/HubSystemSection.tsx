import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Target, Brain, LayoutDashboard, Layers } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';

export const HubSystemSection = () => {
    const layers = [
        {
            icon: Zap,
            number: "01",
            title: "ATIVACAO",
            text: "De leads parados a oportunidades quentes. Automacao de disparos, sequencias de engajamento, reativacao de base fria.",
            product: "DisparaLead"
        },
        {
            icon: Target,
            number: "02",
            title: "RASTREAMENTO",
            text: "De onde vem cada lead, cada visita, cada venda. Rastreamento de fonte, midia, campanha. Integracao com anuncios e organic.",
            product: "RastreiaLead"
        },
        {
            icon: Brain,
            number: "03",
            title: "AUDITORIA COM IA",
            text: "Cada conversa analisada. Cada gap identificado. IA que le WhatsApp e email, aponta onde vendas estao perdidas, sugere intervencoes.",
            product: "AuditaLead"
        },
        {
            icon: LayoutDashboard,
            number: "04",
            title: "ESTRUTURA DE CRM",
            text: "Pipeline visual, processos claros, metricas que importam. Nao so uma ferramenta, mas um sistema que time realmente usa.",
            product: "GerenciaLead"
        },
        {
            icon: Layers,
            number: "05",
            title: "INTEGRACAO TOTAL",
            text: "Tudo conectado. Nada em silo. WhatsApp, email, telefone, anuncios, CRM, automacao. Uma so fonte de verdade.",
            product: "Hub Completo"
        },
    ];

    const scrollToForm = () => {
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="py-24 relative overflow-hidden bg-transparent">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                            Voce nao precisa de mais ferramentas.
                            <br />
                            <span className="text-primary-400">Precisa de sistema.</span>
                        </h2>
                        <p className="text-lg text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
                            O Hub de Escala Comercial com IA integra as 5 camadas que
                            sua operacao precisa para escalar sem voce.
                        </p>
                    </motion.div>
                </div>

                <div className="max-w-6xl mx-auto space-y-6">
                    {layers.map((layer, idx) => {
                        const Icon = layer.icon;
                        const isEven = idx % 2 === 0;

                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: isEven ? -20 : 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                            >
                                <GlassCard
                                    variant="glow"
                                    className={`p-6 md:p-8 flex flex-col md:flex-row items-start gap-6 ${isEven ? '' : 'md:flex-row-reverse'}`}
                                >
                                    <div className="flex-shrink-0">
                                        <div className="w-14 h-14 rounded-xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                                            <Icon className="w-7 h-7 text-primary-400" />
                                        </div>
                                    </div>

                                    <div className="flex-grow">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-xs font-mono text-primary-400">CAMADA {layer.number}</span>
                                            <span className="text-xs px-2 py-0.5 bg-primary-500/10 rounded-full text-primary-400">{layer.product}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-2">{layer.title}</h3>
                                        <p className="text-gray-400 text-sm leading-relaxed">{layer.text}</p>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Pratfall Effect */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="text-center mt-16"
                >
                    <div className="max-w-2xl mx-auto bg-white/[0.02] border border-white/5 rounded-2xl p-8">
                        <p className="text-lg text-white font-medium mb-2">
                            Nao e o sistema mais barato do mercado.
                        </p>
                        <p className="text-gray-400">
                            E o sistema que funciona na economia real.
                            <br />
                            <span className="text-primary-400">Testado em 100+ empresas antes de chegar ate voce.</span>
                        </p>
                    </div>
                </motion.div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-12"
                >
                    <Button variant="primary" size="lg" glow onClick={scrollToForm}>
                        Descobrir Qual Camada Resolve Meu Problema
                    </Button>
                </motion.div>
            </div>
        </section>
    );
};
