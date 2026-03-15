import React from 'react';
import { motion } from 'framer-motion';
import { Users, MessageSquare, Database, Search, UserCog, Eye, ArrowRight } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const RealitySection = () => {
    const painPoints = [
        {
            icon: Users,
            title: "LEADS DESORGANIZADOS",
            text: "Voce nao sabe onde esta cada lead, muito menos de onde ele veio.",
            metric: "Warning: Chaos"
        },
        {
            icon: MessageSquare,
            title: "WHATSAPP CAOTICO",
            text: "Vendedores usam numero pessoal, conversas se perdem, cliente recebe tres respostas diferentes.",
            metric: "Warning: Leakage"
        },
        {
            icon: Database,
            title: "CRM MAL ESTRUTURADO",
            text: "Voce pagou caro por um sistema que ninguem usa direito. Ou pior: ninguem usa.",
            metric: "Warning: Waste"
        },
        {
            icon: Search,
            title: "FALTA DE RASTREIO",
            text: "De onde veio essa venda? Se voce ja fez essa pergunta, esta vendendo no escuro.",
            metric: "Warning: Blind"
        },
        {
            icon: UserCog,
            title: "VENDADORES SEM PADRAO",
            text: "Cada um atende do seu jeito, sem processo, sem script, sem follow-up consistente.",
            metric: "Warning: Inconsistent"
        },
        {
            icon: Eye,
            title: "DONO SEM VISIBILIDADE",
            text: "Voce so descobre problema depois que cliente ja foi embora. Ou quando ja e tarde demais.",
            metric: "Warning: Reactive"
        },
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
                            Se voce reconhece <span className="text-primary-400">3 ou mais</span> desses sinais,
                            <br className="hidden md:block" />
                            sua operacao comercial tem buraco.
                        </h2>
                    </motion.div>
                </div>

                <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                                    className="p-6 h-full flex flex-col group border-t-primary-500/20"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-primary-500/5 flex items-center justify-center mb-6 border border-primary-500/20">
                                        <Icon className="w-5 h-5 text-primary-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white mb-3 tracking-wide uppercase">{point.title}</h3>
                                    <p className="text-sm text-gray-400 font-light leading-relaxed mb-6 flex-grow">{point.text}</p>

                                    <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-xs font-mono text-primary-500/50 group-hover:text-primary-400 transition-colors">
                                        <ArrowRight className="w-3 h-3" />
                                        <span>{point.metric}</span>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Transition Text */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-16"
                >
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                        E a pior parte? <span className="text-white">Voce provavelmente normalizou isso.</span>
                        <br />
                        Achou que era assim mesmo. Que todo mundo passava pelo mesmo.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
