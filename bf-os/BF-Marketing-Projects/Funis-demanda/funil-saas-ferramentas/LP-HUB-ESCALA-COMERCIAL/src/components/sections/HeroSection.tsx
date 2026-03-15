import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';

export const HeroSection = () => {
    const scrollToForm = () => {
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 overflow-hidden flex flex-col items-center justify-center min-h-[90vh]">
            <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">

                {/* Pre-headline Pill */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8 backdrop-blur-sm"
                >
                    <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                    <span className="text-sm font-medium text-primary-400 tracking-wide">INFRAESTRUTURA DE ESCALA PARA PMEs</span>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 leading-[1.15] max-w-4xl tracking-tight"
                >
                    Sua operacao comercial esta
                    <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">sangrando.</span>
                    <br />
                    <span className="text-white/80">E voce nem sabe quanto esta perdendo.</span>
                </motion.h1>

                {/* Subheadline */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="text-lg md:text-xl text-gray-400 font-light mb-10 max-w-2xl leading-relaxed"
                >
                    O Hub de Escala Comercial com IA integra rastreamento, auditoria, CRM e automacao
                    em um sistema que funciona. <span className="text-white">Criado por quem viveu essa dor.</span>
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center gap-4 mb-12"
                >
                    <Button size="lg" glow onClick={scrollToForm}>
                        Agendar Demo Direcionada
                    </Button>
                    <Button variant="outline" size="lg" onClick={scrollToForm}>
                        Ver Como Funciona
                    </Button>
                </motion.div>

                {/* Quick Proof */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-sm text-gray-400"
                >
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary-400" />
                        <span>+100 empresas usando</span>
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary-400" />
                        <span>Criado por Bruno Falcao</span>
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary-400" />
                        <span>R$0 para ver demo</span>
                    </div>
                </motion.div>

                {/* Dashboard Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
                    className="relative w-full max-w-4xl mx-auto mt-16"
                >
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.15)_0%,_rgba(0,0,0,0)_60%)] pointer-events-none -z-10" />

                    {/* Dashboard Card */}
                    <div className="relative bg-dark-800/40 border border-primary-500/20 rounded-2xl backdrop-blur-md shadow-[0_0_50px_rgba(16,185,129,0.1)] overflow-hidden">
                        {/* Top Bar */}
                        <div className="w-full h-10 border-b border-white/5 bg-white/[0.02] flex items-center px-4 justify-between">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                            </div>
                            <div className="text-[10px] text-primary-400/50 font-mono tracking-widest">HUB_ESCALA_COMERCIAL_V1</div>
                        </div>

                        {/* Content */}
                        <div className="p-6 md:p-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                                    <span className="text-xs text-gray-500 uppercase tracking-widest">Leads Rastreados</span>
                                    <div className="text-2xl font-display text-white mt-2">2.4M</div>
                                    <span className="text-xs text-primary-400">+12.5%</span>
                                </div>
                                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                                    <span className="text-xs text-gray-500 uppercase tracking-widest">Conversas Auditadas</span>
                                    <div className="text-2xl font-display text-white mt-2">847K</div>
                                    <span className="text-xs text-primary-400">+8.3%</span>
                                </div>
                                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                                    <span className="text-xs text-gray-500 uppercase tracking-widest">Taxa de Conversao</span>
                                    <div className="text-2xl font-display text-white mt-2">24.8%</div>
                                    <span className="text-xs text-primary-400">+5.2%</span>
                                </div>
                            </div>

                            {/* Chart Placeholder */}
                            <div className="h-32 bg-gradient-to-t from-primary-900/20 to-transparent border border-white/5 rounded-xl flex items-end px-4 pb-4">
                                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 50">
                                    <defs>
                                        <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.4)" />
                                            <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
                                        </linearGradient>
                                    </defs>
                                    <motion.path
                                        animate={{ pathLength: [0, 1] }}
                                        transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                                        d="M0,40 Q15,35 25,30 T50,25 T75,20 T100,15"
                                        fill="none"
                                        stroke="#10B981"
                                        strokeWidth="2"
                                    />
                                    <path
                                        d="M0,40 Q15,35 25,30 T50,25 T75,20 T100,15 L100,50 L0,50 Z"
                                        fill="url(#chart-glow)"
                                        className="opacity-50"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                </motion.div>

            </div>
        </section>
    );
};
