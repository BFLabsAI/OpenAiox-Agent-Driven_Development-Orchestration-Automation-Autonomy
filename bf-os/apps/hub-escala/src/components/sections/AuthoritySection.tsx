import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, Building2, Mic } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

export const AuthoritySection = () => {
    const credentials = [
        { icon: Building2, text: "CMO do maior ecossistema B2B do Norte/Nordeste" },
        { icon: Users, text: "Ex-HUB85: 200k/mes, 25 funcionarios, 100 clientes" },
        { icon: Award, text: "Mentor de +50 empresarios" },
        { icon: Mic, text: "Palestrante em eventos de negocio e tecnologia" },
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-gradient-to-b from-transparent via-primary-500/[0.02] to-transparent">
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 text-white tracking-tight">
                                Quem criou isso nao foi dev em garage.
                                <br />
                                <span className="text-primary-400">Foi empresario que sangrou na operacao.</span>
                            </h2>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        <GlassCard variant="glow" className="p-8 md:p-10">
                            <div className="flex flex-col md:flex-row gap-8">
                                {/* Photo/Avatar */}
                                <div className="flex-shrink-0 flex justify-center">
                                    <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-primary-500/20 to-primary-600/10 border border-primary-500/20 flex items-center justify-center">
                                        <span className="text-5xl md:text-6xl font-display font-bold text-primary-400">BF</span>
                                    </div>
                                </div>

                                {/* Bio */}
                                <div className="flex-grow text-center md:text-left">
                                    <h3 className="text-2xl font-display font-bold text-white mb-1">Bruno Falcao</h3>
                                    <p className="text-primary-400 text-sm mb-6">Fundador, BF Labs</p>

                                    <p className="text-gray-300 leading-relaxed mb-6">
                                        Deportado dos EUA em 2018 com uma mala. Construiu a HUB85 de zero ate 200k/mes
                                        com 25 funcionarios e 100 clientes. Foi traido por socios, fechou a empresa
                                        por integridade, e voltou mais forte como CMO do maior ecossistema B2B do Norte/Nordeste.
                                    </p>

                                    <p className="text-white italic mb-8">
                                        "Eu criei o Hub porque nao existia. Tive que aprender da forma dificil.
                                        Agora quero que voce nao precise passar pelo mesmo."
                                    </p>

                                    {/* Credentials */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {credentials.map((cred, idx) => {
                                            const Icon = cred.icon;
                                            return (
                                                <div key={idx} className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0">
                                                        <Icon className="w-4 h-4 text-primary-400" />
                                                    </div>
                                                    <span className="text-xs text-gray-400">{cred.text}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Quote Footer */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="text-center mt-8"
                    >
                        <p className="text-sm text-gray-500">
                            Arquetipos: Heroi + Mago + Governante | Lema: "Melhor morrer em pe do que viver de joelhos."
                        </p>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
