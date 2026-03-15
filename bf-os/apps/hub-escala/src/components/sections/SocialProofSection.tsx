import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, Target, Users, Quote } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const SocialProofSection = () => {
    const metrics = [
        { icon: TrendingUp, value: "+40%", label: "Produtividade comercial", sublabel: "em media" },
        { icon: Clock, value: "-35%", label: "Ciclo de vendas", sublabel: "reduzido" },
        { icon: Target, value: "+25%", label: "Taxa de conversao", sublabel: "leads -> oportunidades" },
        { icon: Users, value: "100+", label: "Empresas", sublabel: "usando o Hub" },
    ];

    const testimonials = [
        {
            quote: "Antes do Hub, eu nao sabia de onde vinham minhas vendas. Hoje tenho clareza total. Consigo tomar decisao baseada em dado, nao em achismo.",
            author: "Marcos Silva",
            role: "CEO",
            company: "TechStart"
        },
        {
            quote: "Implementamos em 2 semanas. O time aderiu porque e simples. Nao tivemos aquela resistencia de sempre com ferramenta nova.",
            author: "Ana Costa",
            role: "Diretora Comercial",
            company: "VendaMais"
        },
        {
            quote: "O Bruno entende porque ele viveu. Nao e consultor de PowerPoint. E empresario que sujou a mao.",
            author: "Ricardo Mendes",
            role: "Fundador",
            company: "AgroTech"
        }
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-transparent">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                            Nao acredita na gente?
                            <br />
                            <span className="text-primary-400">Acredita em quem ja esta usando.</span>
                        </h2>
                    </motion.div>
                </div>

                {/* Metrics */}
                <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
                    {metrics.map((metric, idx) => {
                        const Icon = metric.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                            >
                                <GlassCard variant="glow" className="p-6 text-center">
                                    <Icon className="w-6 h-6 text-primary-400 mx-auto mb-3" />
                                    <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">{metric.value}</div>
                                    <div className="text-sm text-gray-300">{metric.label}</div>
                                    <div className="text-xs text-gray-500">{metric.sublabel}</div>
                                </GlassCard>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Testimonials */}
                <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
                    {testimonials.map((testimonial, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.15, duration: 0.5 }}
                        >
                            <GlassCard variant="ghost" className="p-6 h-full flex flex-col">
                                <Quote className="w-8 h-8 text-primary-500/30 mb-4" />
                                <p className="text-gray-300 text-sm leading-relaxed mb-6 flex-grow italic">
                                    "{testimonial.quote}"
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-bold">
                                        {testimonial.author.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-white text-sm font-medium">{testimonial.author}</div>
                                        <div className="text-gray-500 text-xs">{testimonial.role}, {testimonial.company}</div>
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
