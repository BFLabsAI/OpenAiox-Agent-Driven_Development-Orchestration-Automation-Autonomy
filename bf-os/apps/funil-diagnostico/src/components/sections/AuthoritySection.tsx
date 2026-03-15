import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { ShieldCheck, Check, X } from 'lucide-react';

export const AuthoritySection = () => {
    const noBulshitList = [
        "NÃO vendo chatbot genérico que irrita seu cliente",
        "NÃO prometo milagre de faturamento em 7 dias",
        "NÃO faço PowerPoint bonito sem entrega técnica",
        "NÃO embrulho pacote fechado pra quem precisa de sob medida",
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-transparent">
            {/* Background elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-[radial-gradient(ellipse_at_center,_rgba(0,184,217,0.1)_0%,_rgba(0,0,0,0)_70%)] pointer-events-none -z-10" />

            <div className="container mx-auto px-4 relative z-10 max-w-6xl">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-display font-medium text-white mb-4 tracking-tight">
                            Sem garantias mágicas. <br />
                            <span className="text-cyan-400">Com validação real.</span>
                        </h2>
                        <p className="text-gray-400 font-light max-w-2xl mx-auto">
                            Eu não sou consultor de palco. Desenvolvo sistemas com IA porque essa é a tecnologia que eu gostaria de ter tido quando operava no chão de fábrica da minha empresa.
                        </p>
                    </motion.div>
                </div>

                {/* 3 Column Authority Layout (Mimicking Pricing Layout) */}
                <div className="grid lg:grid-cols-3 gap-6 items-center">

                    {/* Left Card - The Journey */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <GlassCard variant="ghost" className="p-8 h-full min-h-[440px] flex flex-col text-center">
                            <h3 className="text-xl font-medium text-white mb-6">A Jornada</h3>
                            <div className="w-full h-px bg-white/10 mb-8"></div>
                            <p className="text-gray-400 font-light leading-relaxed mb-6">
                                Comecei do zero absoluto e cheguei a R$200k/mês. Construí um time de 25 funcionários para atender 100 clientes.
                            </p>
                            <p className="text-gray-400 font-light leading-relaxed">
                                Vi na pele o preço de estruturar uma empresa inteira apenas em cima de pessoas. Escalava faturamento, mas destruía a margem. A conta não fechava.
                            </p>
                        </GlassCard>
                    </motion.div>

                    {/* Center Card - The Authority (Glowing) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="relative z-10"
                    >
                        {/* Huge glow behind center card */}
                        <div className="absolute inset-0 bg-cyan-500/20 blur-[60px] rounded-full pointer-events-none" />

                        <GlassCard variant="glow" className="h-[480px]">
                            <div className="bg-[#020617]/90 rounded-2xl p-8 h-full flex flex-col items-center text-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />

                                <ShieldCheck className="w-20 h-20 text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(0,229,255,0.5)]" />
                                <div className="inline-flex px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs font-bold text-cyan-400 tracking-widest mb-4">
                                    CEO BF LABS
                                </div>
                                <h3 className="text-3xl font-display font-medium text-white mb-2">Bruno Falcão</h3>
                                <p className="text-cyan-50/70 font-light text-sm mb-8 px-2 leading-relaxed">
                                    À frente do maior ecossistema B2B do Norte/Nordeste do Brasil.
                                </p>

                                <div className="w-full flex flex-col gap-4 text-sm text-left px-2 mt-auto">
                                    <div className="flex items-center gap-3 text-cyan-50 border-b border-cyan-500/20 pb-3">
                                        <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                                        <span className="font-light">Sistemas validados no mercado</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-cyan-50 border-b border-cyan-500/20 pb-3">
                                        <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                                        <span className="font-light">Foco exclusivo em margem real</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-cyan-50 flex-1 content-start">
                                        <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                                        <span className="font-light">Arquitetura de dados sob medida</span>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Right Card - What I Don't Do */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard variant="ghost" className="p-8 h-full min-h-[440px] flex flex-col items-center">
                            <h3 className="text-xl font-medium text-white mb-6">O que NÃO faço</h3>
                            <div className="w-full h-px bg-white/10 mb-8"></div>
                            <div className="w-full space-y-6 text-left">
                                {noBulshitList.map((item, i) => (
                                    <div key={i} className="flex items-start gap-4">
                                        <div className="mt-1 w-5 h-5 rounded-md bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                            <X className="w-3 h-3 text-gray-400" />
                                        </div>
                                        <span className="text-gray-400 font-light text-sm leading-relaxed">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
