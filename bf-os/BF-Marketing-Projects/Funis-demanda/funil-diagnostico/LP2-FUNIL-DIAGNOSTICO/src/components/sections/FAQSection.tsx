import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const faqs = [
        {
            q: "IA não é muito complexa para uma empresa do meu tamanho?",
            a: "Olha, complexidade é implementação errada. IA bem feita é invisível — você nem percebe que tá lá. Você não precisa entender o motor pra dirigir o carro, certo? O diagnóstico serve exatamente pra descobrir o que faz sentido pro SEU tamanho. Não vou te vender o que você não precisa."
        },
        {
            q: "Já tentei automação/CRM/bot e não funcionou.",
            a: "Eu entendo. Mas ferramenta isolada não é sistema. Você tentou instalar janelas sem construir a casa. IA é fundação, não decoração. No diagnóstico, eu te mostro a diferença entre as duas coisas. Aí você decide."
        },
        {
            q: "Não tenho orçamento pra isso agora.",
            a: "O diagnóstico é gratuito. Você só investe se fizer sentido. Mas me responde uma coisa: qual o custo de NÃO fazer? Quanto você vai perder nos próximos 6 meses mantendo o modelo atual? Às vezes o mais caro é continuar como tá."
        },
        {
            q: "Não vou ficar dependente de tecnologia?",
            a: "Você JÁ é dependente — de pessoas que faltam, erram e pedem aumento. IA não tira controle. Dá controle. Sistema não pede férias, não pede aumento, não te trai. Pensa nisso."
        },
        {
            q: "Isso não é mais uma promessa mágica de tecnologia?",
            a: "Eu não prometo milagre. Prometo trabalho duro e tecnologia aplicada. Diagnóstico não é proposta de venda. É clareza. Você decide depois se quer avançar. Se não fizer sentido, a gente encerra por ali. Sem pressão."
        },
        {
            q: "Meu negócio é muito específico pra IA genérica.",
            a: "Por isso é diagnóstico. Não existe solução genérica comigo. Existe arquitetura sob medida. Primeiro eu entendo sua especificidade, depois a gente propõe. Se eu não conseguir te ajudar, eu sou o primeiro a falar."
        }
    ];

    return (
        <section className="py-32 relative overflow-hidden bg-transparent">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-4xl mx-auto mb-20">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 text-white tracking-tight"
                    >
                        Perguntas  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">frequentes</span>
                    </motion.h2>
                </div>

                <div className="max-w-4xl mx-auto space-y-4">
                    {faqs.map((faq, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className={`border ${openIndex === idx ? 'border-cyan-500/40 bg-navy-800/80' : 'border-white/10 bg-white/5'} rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300`}
                        >
                            <div
                                className="p-6 md:p-8 flex items-center justify-between gap-6 cursor-pointer select-none"
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                            >
                                <h4 className={`text-lg md:text-xl font-medium tracking-wide ${openIndex === idx ? 'text-white' : 'text-gray-300'}`}>{faq.q}</h4>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 shrink-0 ${openIndex === idx ? 'rotate-180 bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'bg-white/5 text-gray-500'}`}>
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
                                        <div className="px-6 md:px-8 pb-8 pt-0 text-cyan-50/60 font-light leading-relaxed text-lg border-t border-white/5">
                                            <div className="pt-6">{faq.a}</div>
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
