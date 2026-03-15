import React from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, Users2, BarChart3, Clock, Lock, ArrowRight } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const ConsequenceSection = () => {
    const consequences = [
        {
            icon: TrendingDown,
            title: "BAIXA PREVISIBILIDADE",
            text: "Voce nao sabe quanto vai faturar mes que vem. Vende no susto, fecha no desespero.",
        },
        {
            icon: Users2,
            title: "CRESCIMENTO TRAVADO EM PESSOAS",
            text: "Para vender mais, precisa contratar mais. Escala que depende de gente nao e escala. E dor de cabeca.",
        },
        {
            icon: BarChart3,
            title: "MARKETING SEM ROI",
            text: "Gasta com anuncios, mas nao prova o que funciona. Marqueteiro fala que ta indo bem. Vendedor fala que lead e fraco.",
        },
        {
            icon: Clock,
            title: "VENDADORES IMPRODUTIVOS",
            text: "Metade do time gasta 80% do tempo em tarefas que nao vendem. Prospeccao manual, follow-up solto.",
        },
        {
            icon: Lock,
            title: "DONO REFEM DA OPERACAO",
            text: "Voce nao consegue sair uma semana sem a coisa desandar. E se sair, gasta a viagem no celular apagando incendio.",
        },
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-gradient-to-b from-transparent via-cta-red/[0.02] to-transparent">
            {/* Background Warning Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-cta-red/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cta-red/20 rounded-full blur-[100px]" />
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                            O custo de nao fazer nada
                            <br />
                            <span className="text-cta-orange">e maior que voce imagina.</span>
                        </h2>
                        <p className="text-lg text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
                            Enquanto voce adia, o buraco cresce. Veja o que voce ja esta perdendo.
                        </p>
                    </motion.div>
                </div>

                <div className="max-w-5xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {consequences.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                                className={idx === 4 ? "md:col-span-2 lg:col-span-1" : ""}
                            >
                                <GlassCard
                                    variant="ghost"
                                    className="p-6 h-full flex flex-col group border-t-cta-orange/20 hover:border-t-cta-orange/40"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-cta-orange/5 flex items-center justify-center mb-6 border border-cta-orange/20">
                                        <Icon className="w-5 h-5 text-cta-orange" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white mb-3 tracking-wide uppercase">{item.title}</h3>
                                    <p className="text-sm text-gray-400 font-light leading-relaxed flex-grow">{item.text}</p>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Impact Quote */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="text-center mt-16"
                >
                    <div className="max-w-3xl mx-auto bg-white/[0.02] border border-white/5 rounded-2xl p-8 backdrop-blur-sm">
                        <p className="text-xl md:text-2xl text-white font-medium leading-relaxed mb-4">
                            "Isso nao e drama. E matematica.
                        </p>
                        <p className="text-lg text-gray-400 leading-relaxed">
                            Enquanto sua operacao sangra, concorrencia avanca.
                            <br />
                            E um dia voce acorda e nao entende como perdeu espaco."
                        </p>
                        <div className="mt-6 flex items-center justify-center gap-2 text-cta-orange">
                            <ArrowRight className="w-4 h-4" />
                            <span className="text-sm font-medium">Bruno Falcao, Fundador BF Labs</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
