import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Clock, Zap } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { MultiStepForm } from '../ui/MultiStepForm';

export const QualificationFormSection = () => {
    const handleFormSubmit = (data: Record<string, string>) => {
        console.log('Form submitted:', data);
        // Here you would typically:
        // 1. Send data to your CRM/backend
        // 2. Redirect to calendar booking
        // 3. Show success message
        alert('Formulario enviado com sucesso! Redirecionando para agendamento...');
    };

    return (
        <section id="qualification-form" className="py-24 relative overflow-hidden bg-gradient-to-b from-transparent via-primary-500/[0.02] to-transparent">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                                Vamos descobrir juntos se o Hub
                                <br />
                                <span className="text-primary-400">faz sentido para voce.</span>
                            </h2>
                            <p className="text-lg text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
                                Responda 7 perguntas. Leva 2 minutos.
                                <br />
                                <span className="text-white">Suas respostas direcionam a demo para a sua dor especifica.</span>
                            </p>
                        </motion.div>
                    </div>

                    {/* Form Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard variant="glow" className="p-6 md:p-10">
                            <MultiStepForm onSubmit={handleFormSubmit} />
                        </GlassCard>
                    </motion.div>

                    {/* Reassurance */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="flex flex-wrap items-center justify-center gap-8 mt-8"
                    >
                        <div className="flex items-center gap-2 text-gray-400">
                            <ShieldCheck className="w-5 h-5 text-primary-400" />
                            <span className="text-sm">Sem compromisso</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                            <Clock className="w-5 h-5 text-primary-400" />
                            <span className="text-sm">Demo personalizada</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                            <Zap className="w-5 h-5 text-primary-400" />
                            <span className="text-sm">~30 minutos</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
