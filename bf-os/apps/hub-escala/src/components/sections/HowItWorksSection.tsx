import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, MonitorPlay, FileText, Rocket } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const HowItWorksSection = () => {
    const steps = [
        {
            icon: ClipboardList,
            number: "01",
            title: "QUALIFICACAO",
            text: "Voce responde o formulario. A gente entende sua dor, sua operacao, seu momento."
        },
        {
            icon: MonitorPlay,
            number: "02",
            title: "DEMO DIRECIONADA",
            text: "Mostramos a ferramenta que resolve SEU problema. Nao um tour generico de tudo que existe."
        },
        {
            icon: FileText,
            number: "03",
            title: "PROPOSTA MODULAR",
            text: "Voce recebe proposta com o que faz sentido para voce. Sem pacote forcado. Sem funcionalidade inutil."
        },
        {
            icon: Rocket,
            number: "04",
            title: "IMPLEMENTACAO HANDS-ON",
            text: "A gente nao entrega manual e some. Implementamos junto com voce. Treinamos seu time. So vai embora quando estiver funcionando."
        }
    ];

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
                            Do caos ao sistema em 4 passos.
                            <br />
                            <span className="text-primary-400">Sem complicacao. Sem promessa de milagre.</span>
                        </h2>
                    </motion.div>
                </div>

                <div className="max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-8">
                        {steps.map((step, idx) => {
                            const Icon = step.icon;
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.15, duration: 0.5 }}
                                >
                                    <GlassCard variant="ghost" className="p-6 h-full flex gap-5 group">
                                        <div className="flex-shrink-0">
                                            <div className="w-14 h-14 rounded-xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                                                <Icon className="w-7 h-7 text-primary-400" />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-mono text-primary-400 mb-1">PASSO {step.number}</div>
                                            <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                                            <p className="text-sm text-gray-400 leading-relaxed">{step.text}</p>
                                        </div>
                                    </GlassCard>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Reassurance Quote */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-16"
                >
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                        "Se nao fizer sentido, a gente fala.
                        <br />
                        <span className="text-white">Nao vendemos o que voce nao precisa. Sim e sim, nao e nao."</span>
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
