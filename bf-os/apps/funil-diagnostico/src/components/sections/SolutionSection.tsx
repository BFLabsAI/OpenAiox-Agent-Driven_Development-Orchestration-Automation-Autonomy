import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';

export const SolutionSection = () => {
    return (
        <section className="py-24 relative overflow-hidden bg-transparent border-t border-white/[0.02]">
            {/* Massive background glow replicating reference blue sphere */}
            <div className="absolute top-0 right-0 w-[80%] h-[800px] bg-[radial-gradient(ellipse_at_top_right,_rgba(0,184,217,0.15)_0%,_rgba(0,0,0,0)_60%)] pointer-events-none -z-10" />

            <div className="container mx-auto px-4 relative z-10 max-w-6xl">
                <div className="mb-16">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-display font-medium text-white mb-4 tracking-tight">
                            IA não é ferramenta. <br />
                            <span className="text-cyan-400">É Camada de Inteligência.</span>
                        </h2>
                        <p className="text-gray-400 font-light max-w-lg">
                            IA bem aplicada não é um software para instalar. É uma estrutura que qualifica e executa automaticamente as ações da sua equipe.
                        </p>
                    </motion.div>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Big Stat Block */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:w-[40%]"
                    >
                        <GlassCard variant="ghost" className="h-[400px] p-2 relative overflow-hidden">
                            <div className="absolute inset-0 bg-cyan-500/5 mix-blend-screen pointer-events-none"></div>

                            <div className="bg-gradient-to-br from-[#020617]/90 to-blue-900/20 rounded-xl p-8 h-full border border-cyan-500/30 flex flex-col justify-between relative shadow-[inset_0_0_60px_rgba(0,184,217,0.05)]">
                                <div className="inline-flex px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-[10px] font-bold text-cyan-400 tracking-widest w-fit mb-12">
                                    MÉTRICAS DE IA
                                </div>

                                <div>
                                    <div className="text-6xl md:text-7xl font-display font-medium text-white mb-2 tracking-tighter drop-shadow-[0_0_20px_rgba(0,229,255,0.3)]">
                                        24/7
                                    </div>
                                    <div className="text-xl text-cyan-50 font-light mb-4">Ação contínua</div>
                                    <p className="text-sm text-gray-400 leading-relaxed max-w-[250px]">
                                        Um sistema de inteligência não dorme, não esquece de mandar e-mail, e analisa relatórios toda a madugada.
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* 4 Grid Small Stats */}
                    <div className="lg:w-[60%] grid grid-cols-2 gap-6">
                        {[
                            { stat: "100%", desc: "Follow-ups automáticos no timing exato" },
                            { stat: "0 hrs", desc: "Tempo perdido gerando planilhas manuais" },
                            { stat: "Q.A.", desc: "Qualificação de leads precisa e imediata" },
                            { stat: "API", desc: "Integração viva: Sistemas conversando" },
                        ].map((item, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.1 * idx }}
                            >
                                <GlassCard variant="ghost" className="p-8 h-full flex flex-col justify-center min-h-[190px]">
                                    <h4 className="text-3xl md:text-4xl text-white font-display font-medium mb-3">{item.stat}</h4>
                                    <p className="text-sm text-gray-400 font-light leading-relaxed">{item.desc}</p>
                                    <div className="mt-6 w-full h-[1px] bg-gradient-to-r from-cyan-500/30 to-transparent"></div>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
