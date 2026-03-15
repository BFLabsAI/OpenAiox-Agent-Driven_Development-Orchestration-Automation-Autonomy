import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { TrendingUp, Clock, Users, Zap, ArrowUpRight, Briefcase } from 'lucide-react';

export const SolutionSection = () => {
    return (
        <section className="py-20 md:py-24 relative overflow-hidden bg-ink-900">
            {/* Background accent */}
            <div className="absolute top-0 right-0 w-[60%] h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_100%_0%,rgba(255,255,255,0.1),transparent_80%)] pointer-events-none -z-10" />

            <div className="container mx-auto px-4 relative z-10 max-w-6xl">
                <div className="mb-16">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-5xl font-display font-semibold text-white mb-4 tracking-tight">
                            IA não é ferramenta. <br />
                            <span className="text-blue-400">É Camada de Inteligência.</span>
                        </h2>
                        <p className="text-slate-400 max-w-lg leading-relaxed">
                            IA bem aplicada não é um software para instalar. É uma estrutura que qualifica e executa automaticamente as ações da sua equipe.
                        </p>
                    </motion.div>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Big ROI Stat Block */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:w-[40%]"
                    >
                        <GlassCard variant="solid" className="h-auto md:h-[400px] p-2 relative overflow-hidden bg-white border border-surface-200">
                            <div className="rounded-xl p-8 h-full flex flex-col justify-between relative">
                                <div className="inline-flex px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-xs font-semibold text-blue-700 tracking-wider w-fit">
                                    RESULTADO PARA SEU NEGÓCIO
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <TrendingUp className="w-8 h-8 text-primary-500" />
                                        <span className="text-lg text-surface-700 font-semibold">Retorno sobre Investimento</span>
                                    </div>
                                    <div className="text-5xl sm:text-6xl md:text-7xl font-display font-bold text-blue-600 mb-2 tracking-tight">
                                        312%
                                    </div>
                                    <div className="text-xl text-surface-700 font-medium mb-4">Em média no primeiro ano</div>
                                    <p className="text-sm text-surface-600 leading-relaxed max-w-[280px]">
                                        Nossos clientes recuperam o investimento em 3-4 meses e começam a ver lucro líquido significativo logo em seguida.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 text-surface-600 text-sm">
                                    <Briefcase className="w-4 h-4 text-primary-500" />
                                    <span>Baseado em 50+ implementações</span>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* 4 Grid Business Stats */}
                    <div className="lg:w-[60%] grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                        {[
                            {
                                icon: Clock,
                                stat: "32h",
                                desc: "Economia semanal de trabalho manual",
                                detail: "Por equipe de vendas"
                            },
                            {
                                icon: Users,
                                stat: "3x",
                                desc: "Mais leads qualificados",
                                detail: "Sem aumentar investimento em ads"
                            },
                            {
                                icon: Zap,
                                stat: "85%",
                                desc: "Redução no tempo de resposta",
                                detail: "Atendimento instantâneo 24/7"
                            },
                            {
                                icon: ArrowUpRight,
                                stat: "67%",
                                desc: "Aumento na taxa de conversão",
                                detail: "Follow-up automatizado inteligente"
                            },
                        ].map((item, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.1 * idx }}
                            >
                                <GlassCard variant="solid" className="p-5 md:p-6 h-full flex flex-col justify-between min-h-[180px] md:min-h-[190px] hover:border-blue-200 transition-colors">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                                            <item.icon className="w-5 h-5 text-blue-500" />
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-3xl md:text-4xl text-blue-600 font-display font-semibold mb-2">{item.stat}</h4>
                                        <p className="text-sm text-surface-700 font-medium leading-relaxed mb-1">{item.desc}</p>
                                        <p className="text-xs text-surface-500">{item.detail}</p>
                                    </div>
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Bottom Trust Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 p-6 bg-white rounded-2xl border border-surface-200 flex flex-col md:flex-row items-center justify-between gap-4"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <p className="font-medium text-surface-800">Crescimento previsível e escalável</p>
                            <p className="text-sm text-surface-500">Sem depender de contratações em massa</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-surface-600">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span>Setup em 7 dias</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span>Suporte humano dedicado</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span>Sem necessidade de TI interno</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
