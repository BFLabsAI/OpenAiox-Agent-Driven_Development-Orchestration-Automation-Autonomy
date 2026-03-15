import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';

export const HeroSection = () => {
    return (
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden flex flex-col items-center justify-center min-h-[90vh]">
            <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">

                {/* Cross-platform Pill */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm"
                >
                    <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-[10px] font-bold text-white">
                        +
                    </div>
                    <span className="text-xs font-medium text-gray-300 tracking-wide">Cross-platform</span>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-5xl md:text-6xl lg:text-7xl font-display font-medium text-white mb-6 leading-[1.15] max-w-4xl tracking-tight"
                >
                    O Futuro da sua operação
                    <br />
                    <span className="text-white/90">Smarter, Faster, Sem Gargalos</span>
                </motion.h1>

                {/* Subheadline */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="text-lg md:text-xl text-cyan-50/60 font-light mb-10 max-w-2xl leading-relaxed"
                >
                    A inteligência artificial aplicada à realidade da sua empresa.
                    Estruture sistemas, automatize tarefas e multiplique sua margem.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center gap-4 mb-24"
                >
                    <Button size="lg" glow onClick={() => document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' })}>
                        Quero Meu Diagnóstico
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' })}>
                        Como Funciona
                    </Button>
                </motion.div>

                {/* The AI Engine Dashboard Graphic - Replacing Empty Panels */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
                    className="relative w-full max-w-4xl mx-auto h-[350px] md:h-[450px] perspective-[1200px] flex justify-center items-center mb-20 mt-10"
                >
                    {/* Background Massive Glow */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,184,217,0.15)_0%,_rgba(0,0,0,0)_60%)] pointer-events-none -z-10" />

                    {/* Main Central Dashboard Glass */}
                    <div className="relative w-[85%] h-[90%] bg-[#020617]/40 border border-cyan-500/30 rounded-2xl backdrop-blur-md shadow-[0_0_50px_rgba(0,184,217,0.15),inset_0_0_30px_rgba(0,184,217,0.05)] overflow-hidden flex flex-col z-20">
                        {/* Dashboard Top Bar */}
                        <div className="w-full h-10 border-b border-cyan-500/20 bg-cyan-900/10 flex items-center px-4 justify-between">
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                            </div>
                            <div className="text-[10px] text-cyan-400/50 font-mono tracking-widest">BFLABS_NEXUS_ENGINE_v2.4</div>
                        </div>

                        {/* Dashboard Content Area */}
                        <div className="flex-1 p-6 relative flex gap-6">

                            {/* Left Side: Code / Process Log Mock */}
                            <div className="w-1/3 h-full border border-cyan-500/10 rounded-xl bg-[#020617]/60 p-4 font-mono text-[10px] text-cyan-400/60 overflow-hidden flex flex-col gap-2 relative">
                                <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-[#020617] to-transparent z-10"></div>
                                <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-[#020617] to-transparent z-10"></div>

                                <motion.div
                                    animate={{ y: [0, -100] }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                    className="flex flex-col gap-2"
                                >
                                    {[...Array(15)].map((_, i) => (
                                        <div key={i} className="flex gap-2">
                                            <span className="text-gray-600">{(100 + i).toString().padStart(4, '0')}</span>
                                            <span className={i % 3 === 0 ? "text-blue-400" : i % 4 === 0 ? "text-purple-400" : "text-cyan-400/80"}>
                                                {i % 3 === 0 ? "await model.analyze(data)" : i % 4 === 0 ? "extracting_insights()..." : "optimizing_workflow() -> OK"}
                                            </span>
                                        </div>
                                    ))}
                                </motion.div>
                            </div>

                            {/* Right Side: Visual Graph & Metrics */}
                            <div className="w-2/3 h-full flex flex-col gap-4">
                                {/* Top Metric Cards */}
                                <div className="flex gap-4 h-24">
                                    <div className="flex-1 bg-cyan-500/5 border border-cyan-500/10 rounded-xl p-4 flex flex-col justify-between">
                                        <span className="text-xs text-gray-500 uppercase tracking-widest">Efficiency</span>
                                        <div className="flex items-end gap-2">
                                            <span className="text-2xl font-display text-white">99.8%</span>
                                            <span className="text-xs text-cyan-400 mb-1">+4.2%</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 bg-cyan-500/5 border border-cyan-500/10 rounded-xl p-4 flex flex-col justify-between">
                                        <span className="text-xs text-gray-500 uppercase tracking-widest">Tasks Executed</span>
                                        <div className="flex items-end gap-2">
                                            <span className="text-2xl font-display text-white">14.2M</span>
                                            <span className="text-xs text-cyan-400 mb-1">/hr</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Main Graph Area */}
                                <div className="flex-1 bg-gradient-to-t from-cyan-900/10 to-transparent border border-cyan-500/10 rounded-xl relative overflow-hidden flex items-end px-4 pb-4">
                                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                                        <defs>
                                            <linearGradient id="hero-glow" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="rgba(0, 229, 255, 0.4)" />
                                                <stop offset="100%" stopColor="rgba(0, 229, 255, 0)" />
                                            </linearGradient>
                                        </defs>

                                        {/* Animated Sine Wave */}
                                        <motion.path
                                            animate={{ pathLength: [0, 1, 0], pathOffset: [0, 1, 0] }}
                                            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                                            d="M0,50 Q25,20 50,50 T100,50"
                                            fill="none"
                                            stroke="#00E5FF"
                                            strokeWidth="1"
                                            filter="drop-shadow(0 0 4px rgba(0,229,255,0.8))"
                                        />

                                        {/* Background Fill */}
                                        <path
                                            d="M0,50 Q25,20 50,50 T100,50 L100,100 L0,100 Z"
                                            fill="url(#hero-glow)"
                                            className="opacity-50"
                                        />
                                    </svg>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Floating Side Panels (Depth) */}
                    <div className="absolute w-[30%] h-[70%] bg-blue-500/5 border border-blue-500/20 rounded-xl backdrop-blur-sm -translate-x-[60%] translate-z-[-100px] skew-y-[10deg] opacity-50 z-10"></div>
                    <div className="absolute w-[30%] h-[70%] bg-cyan-500/5 border border-cyan-500/20 rounded-xl backdrop-blur-sm translate-x-[60%] translate-z-[-100px] skew-y-[-10deg] opacity-50 z-10"></div>

                    {/* Ground Reflection / Massive Glow below dashboard */}
                    <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-[90%] h-24 bg-cyan-500/20 blur-[60px] rounded-[100%] pointer-events-none z-0"></div>
                </motion.div>

                {/* Rating & Trust */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 1 }}
                    className="flex flex-col items-center"
                >
                    <div className="flex gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <svg key={star} className="w-4 h-4 text-cyan-400 fill-cyan-400" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                    <p className="text-gray-400 text-sm font-light mb-8">Tecnologia validada por operações complexas</p>

                    <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-50">
                        {/* Simulated partner logos from reference */}
                        <div className="font-display font-medium text-lg tracking-wider">Unnamed</div>
                        <div className="font-display font-bold text-lg text-cyan-400 flex items-center gap-1">
                            <div className="w-3 h-3 bg-cyan-400 rounded-full"></div> Drops
                        </div>
                        <div className="font-display font-medium text-lg tracking-wider">Nomadio</div>
                        <div className="font-display font-medium text-lg tracking-wider">A I D E A</div>
                        <div className="font-display font-medium text-lg tracking-wider">Concept</div>
                    </div>
                </motion.div>

            </div>
        </section>
    );
};
