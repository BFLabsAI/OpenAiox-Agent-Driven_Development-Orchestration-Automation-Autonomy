import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';

export const StickyCTA = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Show when scrolled past 30% of the page
            const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
            if (scrollPercent > 30 || window.scrollY > 600) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToForm = () => {
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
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
                    <div className="bg-dark-900/90 backdrop-blur-xl border border-white/10 rounded-full p-2 pr-6 shadow-2xl pointer-events-auto flex items-center gap-4 max-w-lg w-full">
                        <Button variant="primary" size="sm" onClick={scrollToForm} glow className="shrink-0">
                            Agendar Demo Gratuita
                        </Button>
                        <p className="text-white text-xs font-medium hidden sm:block truncate">
                            Vagas de implementacao: 4 restantes
                        </p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
