import React from 'react';
import { Button } from '../ui/Button';

export const Footer = () => {
    return (
        <footer className="relative pt-16 md:pt-20 pb-10 md:pb-12 overflow-hidden bg-ink-950 border-t border-white/[0.06]">
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-12 md:mb-16">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold mb-5 text-white">
                        Bora descobrir onde IA pode <br className="hidden md:block" />levar sua operação?
                    </h2>
                    <p className="text-base sm:text-lg md:text-xl text-slate-400 mb-8">
                        30 minutos comigo. Sem compromisso. Você só tem a ganhar.
                    </p>
                    <Button size="lg" glow onClick={() => document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' })}>
                        Quero Meu Diagnóstico
                    </Button>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/[0.06] text-sm text-slate-500">
                    <div className="flex items-center gap-4 mb-4 md:mb-0">
                        <img src="/blue-font-logo.png" alt="BF Labs" className="h-9 w-auto object-contain" />
                        <span>&copy; {new Date().getFullYear()} BF Labs</span>
                    </div>
                    <p>Eu construo tecnologia que funciona na economia real.</p>
                </div>
            </div>
        </footer>
    );
};
