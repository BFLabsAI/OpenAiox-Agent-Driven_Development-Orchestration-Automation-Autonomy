import React from 'react';
import { motion } from 'framer-motion';
import { Linkedin, Instagram, Youtube, Mail, Phone } from 'lucide-react';

export const Footer = () => {
    const currentYear = new Date().getFullYear();

    const quickLinks = [
        { label: "Quem somos", href: "#" },
        { label: "Produtos", href: "#" },
        { label: "Cases", href: "#" },
        { label: "Blog", href: "#" },
        { label: "Contato", href: "#" },
    ];

    const products = [
        { label: "DisparaLead", href: "#" },
        { label: "RastreiaLead", href: "#" },
        { label: "AuditaLead", href: "#" },
        { label: "GerenciaLead", href: "#" },
    ];

    return (
        <footer className="py-16 relative overflow-hidden bg-dark-900 border-t border-white/5">
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                        {/* Brand */}
                        <div className="md:col-span-2">
                            <div className="mb-4">
                                <span className="text-2xl font-display font-bold text-white">BF Labs</span>
                            </div>
                            <p className="text-sm text-gray-400 mb-4 max-w-sm">
                                Hub de Escala Comercial com IA. Criado por Bruno Falcao para PMEs da economia real.
                            </p>
                            <div className="flex items-center gap-4">
                                <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 transition-colors">
                                    <Linkedin className="w-4 h-4 text-gray-400 hover:text-primary-400" />
                                </a>
                                <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 transition-colors">
                                    <Instagram className="w-4 h-4 text-gray-400 hover:text-primary-400" />
                                </a>
                                <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary-500/20 transition-colors">
                                    <Youtube className="w-4 h-4 text-gray-400 hover:text-primary-400" />
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wide">Links Rapidos</h4>
                            <ul className="space-y-2">
                                {quickLinks.map((link, idx) => (
                                    <li key={idx}>
                                        <a href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Products */}
                        <div>
                            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wide">Produtos</h4>
                            <ul className="space-y-2">
                                {products.map((product, idx) => (
                                    <li key={idx}>
                                        <a href={product.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                                            {product.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="flex flex-wrap items-center justify-center gap-6 py-6 border-t border-white/5 mb-6">
                        <div className="flex items-center gap-2 text-gray-400">
                            <Mail className="w-4 h-4" />
                            <span className="text-sm">contato@bflabs.com.br</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                            <Phone className="w-4 h-4" />
                            <span className="text-sm">(00) 00000-0000</span>
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="text-center">
                        <p className="text-xs text-gray-500 mb-4 max-w-2xl mx-auto">
                            Resultados variam de empresa para empresa. Nao garantimos milagres.
                            Garantimos trabalho serio, metodologia testada e compromisso com resolucao de problema.
                        </p>
                        <p className="text-xs text-gray-600">
                            &copy; {currentYear} BF Labs. Todos os direitos reservados.
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};
