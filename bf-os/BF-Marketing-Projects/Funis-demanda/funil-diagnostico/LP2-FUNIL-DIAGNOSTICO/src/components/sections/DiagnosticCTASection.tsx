import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Clock, Shield, Lock, CheckCircle2 } from 'lucide-react';

export const DiagnosticCTASection = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSubmitted(true);
        }, 1500);
    };

    const deliverables = [
        "Nível de dependência humana da sua operação",
        "Maturidade tecnológica atual",
        "Pontos de automação possível imediata",
        "Onde IA gera impacto no SEU caso",
        "Onde IA reduz custo e aumenta margem",
    ];

    return (
        <section className="py-32 relative overflow-hidden bg-transparent" id="diagnostic-form">
            <div className="container mx-auto px-4 relative z-10 flex flex-col items-center">

                {/* The Massive Glow Box CTA from reference */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="w-full max-w-5xl"
                >
                    <div className="relative w-full rounded-[40px] p-1 overflow-hidden shadow-[0_40px_100px_rgba(0,184,217,0.3)]">
                        {/* Animated border glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-600 to-cyan-400 rotate-180 animate-pulse"></div>

                        <div className="relative bg-gradient-to-b from-navy-800 to-[#020617] rounded-[38px] p-10 md:p-16 flex flex-col items-center text-center overflow-hidden">

                            {/* Inner radial glow */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[150%] bg-cyan-500/10 blur-[100px] pointer-events-none mix-blend-screen"></div>

                            <h2 className="text-4xl md:text-5xl lg:text-[56px] font-display font-bold text-white mb-6 leading-tight tracking-tight max-w-3xl drop-shadow-md">
                                Pare de perder tempo com tarefas <br className="hidden md:block" />
                                <span className="text-cyan-400 drop-shadow-[0_0_15px_rgba(0,229,255,0.4)]">que a IA resolve em segundos.</span>
                            </h2>
                            <p className="text-xl text-cyan-50/70 mb-12 max-w-2xl font-light leading-relaxed">
                                Solicite seu diagnóstico gratuito de 30 minutos. Descubra exatamente onde a IA vai reduzir seus custos e aumentar sua margem amanhã.
                            </p>

                            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 text-left relative z-10">

                                <div className="space-y-6">
                                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10 backdrop-blur-md">
                                        <h3 className="text-lg font-bold text-white mb-4 tracking-wide">O que você recebe:</h3>
                                        <ul className="space-y-3">
                                            {deliverables.map((item, idx) => (
                                                <li key={idx} className="flex items-start gap-3 text-cyan-50/70 font-light">
                                                    <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="flex items-start gap-4 bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                                        <Clock className="w-6 h-6 text-red-500 shrink-0" />
                                        <p className="text-red-200/90 text-sm font-light leading-relaxed">
                                            <strong>Aviso:</strong> Atingimos 80% da capacidade mensal de diagnósticos gratuitos. Restam poucas vagas este mês.
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-[#020617]/60 rounded-3xl p-8 border border-cyan-500/30 backdrop-blur-xl shadow-2xl">
                                    {!isSubmitted ? (
                                        <form onSubmit={handleSubmit} className="space-y-5">
                                            <div>
                                                <label htmlFor="name" className="block text-xs font-mono text-cyan-50/50 mb-2 uppercase tracking-widest">Nome Completo</label>
                                                <input type="text" id="name" required placeholder="João Silva" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-white/20 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-light" />
                                            </div>
                                            <div>
                                                <label htmlFor="whatsapp" className="block text-xs font-mono text-cyan-50/50 mb-2 uppercase tracking-widest">WhatsApp</label>
                                                <input type="tel" id="whatsapp" required placeholder="(11) 90000-0000" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-white/20 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-light" />
                                            </div>
                                            <div>
                                                <label htmlFor="email" className="block text-xs font-mono text-cyan-50/50 mb-2 uppercase tracking-widest">E-mail Profissional</label>
                                                <input type="email" id="email" required placeholder="joao@empresa.com.br" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-white/20 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-light" />
                                            </div>

                                            <div className="pt-4">
                                                <Button type="submit" size="lg" glow className="w-full text-lg py-5 shadow-[0_0_30px_rgba(0,229,255,0.3)]" disabled={isSubmitting}>
                                                    {isSubmitting ? 'Enviando...' : 'Quero Meu Diagnóstico'}
                                                </Button>
                                            </div>
                                            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-4 font-mono uppercase tracking-wider">
                                                <Lock className="w-3 h-3 text-cyan-500/50" />
                                                <span>Seus dados estão seguros</span>
                                            </div>
                                        </form>
                                    ) : (
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center h-full flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-cyan-500/30">
                                                <CheckCircle2 className="w-10 h-10 text-cyan-400" />
                                            </div>
                                            <h4 className="text-3xl font-display font-bold text-white mb-4">Recebido!</h4>
                                            <p className="text-cyan-50/70 font-light text-lg">Nossa equipe entrará em contato via WhatsApp em até 24h para agendar.</p>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="mt-12 flex items-center justify-center gap-8 md:gap-16 opacity-60">
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-cyan-400" />
                        <span className="text-sm font-light text-gray-300">Sem compromisso</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-cyan-400" />
                        <span className="text-sm font-light text-gray-300">Apenas 30 minutos</span>
                    </div>
                </div>

            </div>
        </section>
    );
};
