import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, ShieldCheck, Clock, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';

export const FinalCTASection = () => {
    const scrollToForm = () => {
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="py-24 relative overflow-hidden bg-gradient-to-b from-transparent via-cta-orange/[0.02] to-transparent">
            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-cta-orange/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px]" />
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        {/* Urgency Warning */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cta-orange/10 border border-cta-orange/20 mb-8">
                            <AlertTriangle className="w-4 h-4 text-cta-orange" />
                            <span className="text-sm text-cta-orange font-medium">Voce ja perdeu mais um dia...</span>
                        </div>

                        {/* Headline */}
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                            Se voce leu ate aqui,
                            <br />
                            <span className="text-cta-orange">ja perdeu mais um dia de operacao sangrando.</span>
                        </h2>

                        {/* Subheadline */}
                        <p className="text-lg text-gray-400 font-light max-w-2xl mx-auto leading-relaxed mb-10">
                            Agende uma demo direcionada. Sem compromisso. Sem pressao.
                            <br />
                            <span className="text-white">Apenas clareza sobre se o Hub faz sentido para voce.</span>
                        </p>

                        {/* CTA Button */}
                        <Button variant="primary" size="lg" glow onClick={scrollToForm} className="mb-8">
                            <Calendar className="w-5 h-5 mr-2" />
                            Agendar Minha Demo Direcionada
                        </Button>

                        {/* Urgency & Risk Reversal */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                        >
                            <GlassCard variant="ghost" className="p-6 max-w-2xl mx-auto">
                                {/* Urgency */}
                                <div className="flex items-center justify-center gap-3 mb-4 pb-4 border-b border-white/5">
                                    <div className="w-2 h-2 rounded-full bg-cta-orange animate-pulse" />
                                    <p className="text-sm text-gray-300">
                                        Bruno pessoalmente acompanha implementacoes de novos clientes.
                                        <br />
                                        <span className="text-cta-orange font-medium">Capacidade: 10 implementacoes/mes. Quando enche, entra na fila de espera.</span>
                                    </p>
                                </div>

                                {/* Risk Reversal */}
                                <div className="flex flex-wrap items-center justify-center gap-6">
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <ShieldCheck className="w-4 h-4 text-primary-400" />
                                        <span className="text-sm">Demo gratuita</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <Clock className="w-4 h-4 text-primary-400" />
                                        <span className="text-sm">Sem compromisso</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <span className="text-sm">30 minutos</span>
                                    </div>
                                </div>

                                <p className="text-xs text-gray-500 mt-4">
                                    Se nao fizer sentido, a gente fala. Sem pegadinha.
                                </p>
                            </GlassCard>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
