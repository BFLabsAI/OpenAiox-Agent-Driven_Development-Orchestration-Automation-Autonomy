import React from 'react';
import { Button } from '../ui/Button';

export const Footer = () => {
    return (
        <footer className="relative pt-24 pb-12 overflow-hidden bg-navy-900 border-t border-white/10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-cyan-500/10 blur-[100px] pointer-events-none rounded-b-full" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-20">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white text-glow">
                        Bora descobrir onde IA pode <br className="hidden md:block" />levar sua operação?
                    </h2>
                    <p className="text-xl text-gray-300 mb-10">
                        30 minutos comigo. Sem compromisso. Você só tem a ganhar.
                    </p>
                    <Button size="lg" glow onClick={() => document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' })}>
                        Quero Meu Diagnóstico
                    </Button>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 text-sm text-gray-500">
                    <div className="flex items-center gap-4 mb-4 md:mb-0">
                        <img src="/white-font-logo.png" alt="BF Labs" className="h-6 opacity-50" />
                        <span>&copy; {new Date().getFullYear()} BF Labs</span>
                    </div>
                    <p>Eu construo tecnologia que funciona na economia real.</p>
                </div>
            </div>
        </footer>
    );
};
