import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const faqs = [
        {
            q: "O Hub e um CRM?",
            a: "Nao so. E uma infraestrutura completa que inclui CRM, mas tambem rastreamento, auditoria com IA, automacao e integracao. Se voce so precisa de CRM, o Hub pode ser demais para voce."
        },
        {
            q: "Quanto custa?",
            a: "Depende do que voce precisa. Por isso fazemos qualificacao primeiro. Nao vendemos pacote fechado. Vendemos solucao modular. Demo e gratuita. Proposta so sai depois de entender sua realidade."
        },
        {
            q: "Quanto tempo para implementar?",
            a: "De 1 a 4 semanas, dependendo da complexidade. Nossa equipe faz a maior parte. Seu time treina enquanto implementa."
        },
        {
            q: "Meu time vai usar?",
            a: "Sim. Porque o Hub foi desenhado para simplicidade. Se usam WhatsApp, usam o Hub. E nos treinamos ate dominarem."
        },
        {
            q: "Tenho que usar tudo?",
            a: "Nao. Voce usa o que resolve sua dor. Se so precisa de rastreamento, so implementa rastreamento. O Hub e modular."
        },
        {
            q: "Ja tenho CRM. Posso integrar?",
            a: "Sim. O Hub integra com os principais CRMs do mercado. Voce nao precisa jogar fora o que ja funciona. So complementar com o que falta."
        },
        {
            q: "E se nao funcionar?",
            a: "Se implementamos certo e nao funciona, descobrimos junto. Nao temos garantia de resultado milagroso. Mas temos compromisso com resolucao de problema."
        }
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-transparent">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-4xl mx-auto mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight"
                    >
                        Duvidas que aparecem.
                        <br />
                        <span className="text-primary-400">Respostas diretas.</span>
                    </motion.h2>
                </div>

                <div className="max-w-3xl mx-auto space-y-4">
                    {faqs.map((faq, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className={`border rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 ${
                                openIndex === idx
                                    ? 'border-primary-500/40 bg-dark-800/80'
                                    : 'border-white/10 bg-white/5'
                            }`}
                        >
                            <div
                                className="p-6 flex items-center justify-between gap-6 cursor-pointer select-none"
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                            >
                                <h4 className={`text-base md:text-lg font-medium tracking-wide ${
                                    openIndex === idx ? 'text-white' : 'text-gray-300'
                                }`}>
                                    {faq.q}
                                </h4>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 shrink-0 ${
                                    openIndex === idx
                                        ? 'rotate-180 bg-primary-500/20 text-primary-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                                        : 'bg-white/5 text-gray-500'
                                }`}>
                                    <ChevronDown className="w-5 h-5" />
                                </div>
                            </div>

                            <AnimatePresence>
                                {openIndex === idx && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                                    >
                                        <div className="px-6 pb-6 text-gray-400 font-light leading-relaxed border-t border-white/5 pt-4">
                                            {faq.a}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
