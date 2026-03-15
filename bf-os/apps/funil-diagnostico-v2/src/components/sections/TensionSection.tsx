import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';

export const TensionSection = () => {
    return (
        <section className="py-20 md:py-24 relative overflow-hidden bg-ink-900 border-t border-white/[0.06]">
            <div className="absolute top-0 left-0 right-0 h-24 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(255,255,255,0.06),transparent_80%)] pointer-events-none" />

            <div className="container mx-auto px-4 relative z-10 max-w-6xl">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-5xl font-display font-semibold text-white mb-4 tracking-tight">
                            Escalar pessoas não é <br className="hidden md:block" /> escalar a <span className="text-blue-400">inteligência do sistema.</span>
                        </h2>
                        <p className="text-slate-300 font-medium max-w-2xl mx-auto">
                            O modelo tradicional tem limitações matemáticas claras. Se você cresce apenas contratando pessoas, está construindo um passivo disfarçado de ativo.
                        </p>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                    >
                        <GlassCard variant="ghost" className="p-1">
                            <div className="bg-white rounded-xl p-6 md:p-8 h-auto md:h-[400px] flex flex-col justify-between border border-surface-200 relative overflow-hidden group shadow-sm">
                                <div>
                                    <h3 className="text-xl font-medium tracking-wide text-surface-800 mb-2">Crescimento Linear (Humano)</h3>
                                    <p className="text-base text-surface-700 font-medium">Para dobrar a empresa, você dobra a folha de pagamento.</p>
                                </div>

                                <div className="relative h-48 w-full mt-8 flex items-end justify-between px-2 gap-2">
                                    <div className="absolute inset-x-0 bottom-0 top-0 border-b border-l border-surface-200 flex flex-col justify-between pb-8">
                                        <div className="border-t border-surface-200 w-full"></div>
                                        <div className="border-t border-surface-200 w-full"></div>
                                        <div className="border-t border-surface-200 w-full"></div>
                                    </div>
                                    {[18, 34, 52, 72, 92].map((h, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            whileInView={{ height: `${h}%` }}
                                            transition={{ duration: 1, delay: i * 0.1 }}
                                            className="w-full bg-[#d5b9bb]/70 border-t border-[#c79da0] rounded-t relative z-10"
                                        />
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                    >
                        <GlassCard variant="ghost" className="p-1">
                            <div className="bg-white rounded-xl p-6 md:p-8 h-auto md:h-[400px] flex flex-col justify-between border border-surface-200 relative overflow-hidden group shadow-sm">
                                <div className="relative z-10">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold mb-4 tracking-widest uppercase">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> SISTEMA INTELIGENTE
                                    </div>
                                    <h3 className="text-xl font-medium tracking-wide text-surface-800 mb-2">Crescimento Exponencial</h3>
                                    <p className="text-base text-surface-700 font-medium">A margem bruta aumenta. O custo marginal beira a zero.</p>
                                </div>

                                <div className="relative h-48 w-full mt-8 flex flex-col justify-end px-2 gap-2 overflow-hidden">
                                    <div className="absolute inset-x-0 bottom-0 top-0 border-b border-l border-surface-200 flex flex-col justify-between pb-8 z-0">
                                        <div className="border-t border-surface-200 w-full"></div>
                                        <div className="border-t border-surface-200 w-full"></div>
                                        <div className="border-t border-surface-200 w-full"></div>
                                    </div>

                                    <svg className="absolute inset-0 w-full h-full z-10" preserveAspectRatio="none" viewBox="0 0 100 100">
                                        <defs>
                                            <linearGradient id="accent-glow" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="rgba(16, 185, 129, 0.30)" />
                                                <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
                                            </linearGradient>
                                        </defs>

                                        <motion.line
                                            initial={{ x2: 0 }}
                                            whileInView={{ x2: 100 }}
                                            transition={{ duration: 1 }}
                                            x1="0" y1="85" y2="85"
                                            stroke="rgba(0,0,0,0.1)"
                                            strokeWidth="0.5"
                                            strokeDasharray="2 2"
                                        />

                                        <motion.path
                                            initial={{ pathLength: 0, opacity: 0 }}
                                            whileInView={{ pathLength: 1, opacity: 1 }}
                                            transition={{ duration: 1.5, ease: "easeInOut" }}
                                            d="M0,85 Q40,85 70,30 T100,0"
                                            fill="none"
                                            stroke="#10b981"
                                            strokeWidth="2"
                                            filter="drop-shadow(0 0 4px rgba(16,185,129,0.35))"
                                        />

                                        <motion.path
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            transition={{ duration: 1.5, delay: 0.2 }}
                                            d="M0,85 Q40,85 70,30 T100,0 L100,100 L0,100 Z"
                                            fill="url(#accent-glow)"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-5 md:gap-6">
                    <GlassCard variant="solid" className="p-5 md:p-6 flex items-center gap-4 md:gap-6 group hover:border-emerald-300 transition-colors">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-200 shrink-0">
                            <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                        </div>
                        <div>
                            <h4 className="text-slate-900 font-semibold mb-1">Execução Automática</h4>
                            <p className="text-sm text-slate-600">Ações que levavam 24h, feitas instantaneamente.</p>
                        </div>
                    </GlassCard>

                    <GlassCard variant="solid" className="p-5 md:p-6 flex items-center gap-4 md:gap-6 group hover:border-blue-300 transition-colors">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-200 shrink-0">
                            <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                        </div>
                        <div>
                            <h4 className="text-slate-900 font-semibold mb-1">Análise em Tempo Real</h4>
                            <p className="text-sm text-slate-600">Avaliação completa de todas as variáveis na hora da decisão.</p>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </section>
    );
};
