import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Database, Clock, MessageSquare, ArrowRight } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const RealitySection = () => {
    const painPoints = [
        { icon: UserPlus, title: "Custo Fixo Linear", text: "Cada novo cliente exige contratar mais uma pessoa para escalar a operação.", metric: "Warning: HR Block" },
        { icon: Database, title: "Dados Mortos", text: "Seu CRM e sistemas têm dados valiosos que ninguém olha ou usa estrategicamente.", metric: "Warning: Value Loss" },
        { icon: Clock, title: "Follow-up Frágil", text: "O relacionamento e fechamento de vendas dependem da memória humana.", metric: "Warning: Leakage" },
        { icon: MessageSquare, title: "Caos de Processo", text: "O WhatsApp comercial é uma bagunça e ninguém sabe quem falou o quê.", metric: "Warning: Chaos" },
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
                        <h2 className="text-3xl md:text-5xl font-display font-medium mb-6 text-white tracking-tight">
                            Você já percebeu isso <br /> na sua empresa?
                        </h2>
                        <p className="text-lg text-cyan-50/60 font-light max-w-2xl mx-auto leading-relaxed">
                            O modelo de operação baseado exclusivamente em contratar mais pessoas para lidar com demanda custa caro e não escala.
                        </p>
                    </motion.div>
                </div>

                <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {painPoints.map((point, idx) => {
                        const Icon = point.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                                className="h-full"
                            >
                                <GlassCard
                                    variant="ghost"
                                    className="p-6 h-full flex flex-col group border-t-cyan-500/20"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-cyan-500/5 flex items-center justify-center mb-6 border border-cyan-500/20">
                                        <Icon className="w-5 h-5 text-cyan-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-3 tracking-wide">{point.title}</h3>
                                    <p className="text-sm text-gray-400 font-light leading-relaxed mb-6 flex-grow">{point.text}</p>

                                    <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-xs font-mono text-cyan-500/50 group-hover:text-cyan-400 transition-colors">
                                        <ArrowRight className="w-3 h-3" />
                                        <span>{point.metric}</span>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
