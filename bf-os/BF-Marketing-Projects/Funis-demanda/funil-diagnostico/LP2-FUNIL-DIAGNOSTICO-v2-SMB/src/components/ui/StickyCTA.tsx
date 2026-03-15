import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';

export const StickyCTA = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsVisible(window.scrollY > 600);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToForm = () => {
        document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 80, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="fixed bottom-5 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none"
                >
                    <div className="bg-ink-900/95 backdrop-blur-xl border border-white/10 rounded-full px-3 py-2 shadow-depth-deep pointer-events-auto flex items-center gap-3 max-w-sm w-full">
                        <Button size="sm" onClick={scrollToForm} className="flex-1">
                            Quero Meu Diagnóstico Gratuito
                        </Button>
                        <p className="text-white/60 text-xs font-medium hidden sm:block pr-2 whitespace-nowrap">
                            Vagas limitadas
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
