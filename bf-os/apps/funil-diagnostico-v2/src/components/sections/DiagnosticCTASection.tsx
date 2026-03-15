import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
        "Mapa claro de gargalos de operação",
        "3 oportunidades imediatas de automação",
        "Plano prático para ganhar margem",
    ];

    return (
        <section className="py-20 md:py-28 relative overflow-hidden bg-ink-800" id="diagnostic-form">
            <div className="container mx-auto px-4 relative z-10 flex flex-col items-center">

                {/* Business CTA Card */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="w-full max-w-5xl"
                >
                    <div className="relative w-full rounded-[32px] p-1 overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.24)]">
                        {/* Accent border */}
                        <div className="absolute inset-0 bg-blue-600"></div>

                        <div className="relative bg-white rounded-[30px] p-8 sm:p-10 md:p-16 flex flex-col items-center text-center overflow-hidden">

                            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-display font-bold text-slate-900 mb-6 leading-tight tracking-tight max-w-3xl">
                                Pare de perder tempo com tarefas <br className="hidden md:block" />
                                <span className="text-blue-600">que a IA resolve em segundos.</span>
                            </h2>
                            <p className="text-base sm:text-lg md:text-xl text-slate-600 mb-8 md:mb-10 max-w-2xl leading-relaxed">
                                Solicite seu diagnóstico gratuito de 30 minutos. Descubra exatamente onde a IA vai reduzir seus custos e aumentar sua margem amanhã.
                            </p>

                            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 md:gap-8 text-left relative z-10">

                                <div className="space-y-4">
                                    <div className="bg-surface-50 rounded-2xl p-5 md:p-6 border border-surface-200">
                                        <h3 className="text-base md:text-lg font-bold text-surface-800 mb-3 tracking-wide">O que você recebe no diagnóstico:</h3>
                                        <ul className="space-y-3">
                                            {deliverables.map((item, idx) => (
                                                <li key={idx} className="flex items-start gap-3 text-slate-700 font-medium">
                                                    <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 p-4 rounded-xl">
                                        <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                                        <p className="text-blue-800 text-sm font-medium leading-relaxed">
                                            Sessão objetiva de 30 minutos, sem compromisso.
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl p-6 md:p-8 border border-surface-200 shadow-xl">
                                    {!isSubmitted ? (
                                        <form onSubmit={handleSubmit} className="space-y-5">
                                            <div>
                                                <label htmlFor="name" className="block text-xs font-medium text-surface-500 mb-2 uppercase tracking-wider">Nome Completo</label>
                                                <input type="text" id="name" required placeholder="João Silva" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                                            </div>
                                            <div>
                                                <label htmlFor="whatsapp" className="block text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">WhatsApp</label>
                                                <input type="tel" id="whatsapp" required placeholder="(11) 90000-0000" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                                            </div>
                                            <div>
                                                <label htmlFor="email" className="block text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">E-mail Profissional</label>
                                                <input type="email" id="email" required placeholder="joao@empresa.com.br" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
                                            </div>

                                            <div className="pt-2">
                                                <Button type="submit" size="lg" glow className="w-full text-base md:text-lg py-4" disabled={isSubmitting}>
                                                    {isSubmitting ? 'Enviando...' : 'Quero Meu Diagnóstico'}
                                                </Button>
                                            </div>
                                            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-4 font-medium uppercase tracking-wider">
                                                <Lock className="w-3 h-3 text-blue-500" />
                                                <span>Seus dados estão seguros</span>
                                            </div>
                                        </form>
                                    ) : (
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center h-full flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-200">
                                                <CheckCircle2 className="w-10 h-10 text-blue-600" />
                                            </div>
                                            <h4 className="text-3xl font-display font-bold text-slate-800 mb-4">Recebido!</h4>
                                            <p className="text-slate-600 text-lg">Nossa equipe entrará em contato via WhatsApp em até 24h para agendar.</p>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="mt-12 flex items-center justify-center gap-8 md:gap-16">
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-medium text-slate-400">Sem compromisso</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-medium text-slate-400">Apenas 30 minutos</span>
                    </div>
                </div>

            </div>
        </section>
    );
};
