import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';

export const TensionSection = () => {
    return (
        <section className="py-24 relative overflow-hidden bg-transparent border-t border-white/[0.02]">
            {/* Very faint background highlight */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-blue-600/5 rounded-[100%] blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-4 relative z-10 max-w-6xl">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-5xl font-display font-medium text-white mb-4 tracking-tight">
                            Escalar pessoas não é <br className="hidden md:block" /> escalar a <span className="text-cyan-400">inteligência do sistema.</span>
                        </h2>
                        <p className="text-gray-400 font-light max-w-2xl mx-auto">
                            O modelo tradicional tem limitações matemáticas claras. Se você cresce apenas contratando pessoas, está construindo um passivo disfarçado de ativo.
                        </p>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    {/* Large Card 1 */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                    >
                        <GlassCard variant="ghost" className="p-1">
                            <div className="bg-[#020617]/80 rounded-xl p-8 h-[400px] flex flex-col justify-between border border-white/5 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-t from-red-500/5 to-transparent pointer-events-none" />

                                <div>
                                    <h3 className="text-xl font-medium tracking-wide text-white mb-2">Crescimento Linear (Humano)</h3>
                                    <p className="text-sm text-gray-400 font-light">Para dobrar a empresa, você dobra a folha de pagamento.</p>
                                </div>

                                {/* Graph UI Mock */}
                                <div className="relative h-48 w-full mt-8 flex items-end justify-between px-2 gap-2">
                                    <div className="absolute inset-x-0 bottom-0 top-0 border-b border-l border-white/10 flex flex-col justify-between pb-8">
                                        <div className="border-t border-white/5 w-full"></div>
                                        <div className="border-t border-white/5 w-full"></div>
                                        <div className="border-t border-white/5 w-full"></div>
                                    </div>
                                    {[20, 40, 60, 80, 100].map((h, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            whileInView={{ height: `${h}%` }}
                                            transition={{ duration: 1, delay: i * 0.1 }}
                                            className="w-full bg-red-500/20 border-t border-red-500/50 rounded-t relative z-10"
                                        />
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Large Card 2 */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                    >
                        <GlassCard variant="ghost" className="p-1">
                            <div className="bg-[#020617]/80 rounded-xl p-8 h-[400px] flex flex-col justify-between border border-cyan-500/30 relative overflow-hidden group shadow-[inset_0_0_40px_rgba(0,184,217,0.05)]">
                                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />

                                <div className="relative z-10">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold mb-4 tracking-widest uppercase">
                                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div> INTELIGÊNCIA ARTIFICIAL
                                    </div>
                                    <h3 className="text-xl font-medium tracking-wide text-white mb-2">Crescimento Exponencial</h3>
                                    <p className="text-sm text-cyan-50/60 font-light">A margem bruta aumenta. O custo marginal beira a zero.</p>
                                </div>

                                {/* Graph UI Mock - Distinct Exponential Line Chart */}
                                <div className="relative h-48 w-full mt-8 flex flex-col justify-end px-2 gap-2 overflow-hidden">
                                    {/* Grid Lines */}
                                    <div className="absolute inset-x-0 bottom-0 top-0 border-b border-l border-white/10 flex flex-col justify-between pb-8 z-0">
                                        <div className="border-t border-white/5 w-full"></div>
                                        <div className="border-t border-white/5 w-full"></div>
                                        <div className="border-t border-white/5 w-full"></div>
                                    </div>

                                    <svg className="absolute inset-0 w-full h-full z-10" preserveAspectRatio="none" viewBox="0 0 100 100">
                                        <defs>
                                            <linearGradient id="cyan-glow" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="rgba(0, 229, 255, 0.4)" />
                                                <stop offset="100%" stopColor="rgba(0, 229, 255, 0)" />
                                            </linearGradient>
                                        </defs>

                                        {/* Flat Cost Line (Baseline) */}
                                        <motion.line
                                            initial={{ x2: 0 }}
                                            whileInView={{ x2: 100 }}
                                            transition={{ duration: 1 }}
                                            x1="0" y1="85" y2="85"
                                            stroke="rgba(255,255,255,0.2)"
                                            strokeWidth="0.5"
                                            strokeDasharray="2 2"
                                        />

                                        {/* Exponential Curve (Scale) */}
                                        <motion.path
                                            initial={{ pathLength: 0, opacity: 0 }}
                                            whileInView={{ pathLength: 1, opacity: 1 }}
                                            transition={{ duration: 1.5, ease: "easeInOut" }}
                                            d="M0,85 Q40,85 70,30 T100,0"
                                            fill="none"
                                            stroke="#00E5FF"
                                            strokeWidth="1.5"
                                            filter="drop-shadow(0 0 4px rgba(0,229,255,0.8))"
                                        />

                                        {/* Area Fill under curve */}
                                        <motion.path
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            transition={{ duration: 1.5, delay: 0.2 }}
                                            d="M0,85 Q40,85 70,30 T100,0 L100,100 L0,100 Z"
                                            fill="url(#cyan-glow)"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Small Card 1 */}
                    <GlassCard variant="ghost" className="p-6 flex items-center gap-6 group hover:border-cyan-500/30 transition-colors">
                        <div className="w-16 h-16 rounded-full bg-cyan-500/5 flex items-center justify-center border border-cyan-500/20 shrink-0 group-hover:border-cyan-400/50 transition-colors">
                            <div className="w-6 h-6 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin"></div>
                        </div>
                        <div>
                            <h4 className="text-white font-medium mb-1 tracking-wide">Processamento Rápido</h4>
                            <p className="text-sm text-gray-400 font-light">Ações que levavam 24h, feitas em milisegundos.</p>
                        </div>
                    </GlassCard>

                    {/* Small Card 2 */}
                    <GlassCard variant="ghost" className="p-6 flex items-center gap-6 group hover:border-cyan-500/30 transition-colors">
                        <div className="w-16 h-16 rounded-xl bg-[#020617] flex items-center justify-center border border-white/10 shrink-0 relative overflow-hidden group-hover:border-cyan-400/50 transition-colors">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,229,255,0.15)_0%,transparent_100%)]"></div>
                            <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#00E5FF]"></div>
                        </div>
                        <div>
                            <h4 className="text-white font-medium mb-1 tracking-wide">Decisões Precisas</h4>
                            <p className="text-sm text-gray-400 font-light">Avaliação de múltiplos pontos instantaneamente.</p>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </section>
    );
};
