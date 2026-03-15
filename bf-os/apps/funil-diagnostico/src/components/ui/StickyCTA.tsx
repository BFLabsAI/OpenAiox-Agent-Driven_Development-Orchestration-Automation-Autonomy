import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';

export const StickyCTA = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Show when scrolled past 600px
            if (window.scrollY > 600) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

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
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 pointer-events-none flex justify-center"
                >
                    {/* Mobile version mostly, but works globally */}
                    <div className="bg-navy-900/80 backdrop-blur-xl border border-white/10 rounded-full p-2 pr-6 shadow-2xl pointer-events-auto flex items-center gap-4 max-w-lg w-full">
                        <Button size="sm" onClick={scrollToForm} glow className="shrink-0">
                            Quero Meu Diagnóstico Gratuito
                        </Button>
                        <p className="text-white text-xs font-medium hidden sm:block truncate">
                            Vagas limitadas neste mês.
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
