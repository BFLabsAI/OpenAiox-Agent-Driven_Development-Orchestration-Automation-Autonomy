import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { Button } from './Button';

interface ExitIntentPopupProps {
    onCtaClick?: () => void;
}

export const ExitIntentPopup: React.FC<ExitIntentPopupProps> = ({ onCtaClick }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [hasShown, setHasShown] = useState(false);

    useEffect(() => {
        const handleMouseLeave = (e: MouseEvent) => {
            // Only trigger when mouse leaves from the top of the page
            if (e.clientY <= 0 && !hasShown) {
                setIsVisible(true);
                setHasShown(true);
            }
        };

        document.addEventListener('mouseleave', handleMouseLeave);
        return () => document.removeEventListener('mouseleave', handleMouseLeave);
    }, [hasShown]);

    const handleClose = () => {
        setIsVisible(false);
    };

    const handleCtaClick = () => {
        setIsVisible(false);
        onCtaClick?.();
        document.getElementById('qualification-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
                        onClick={handleClose}
                    />

                    {/* Popup */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-0 z-[101] flex items-center justify-center p-4"
                    >
                        <div className="relative bg-dark-800 border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl">
                            {/* Close button */}
                            <button
                                onClick={handleClose}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            {/* Content */}
                            <div className="text-center">
                                <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary-500/20">
                                    <ArrowRight className="w-8 h-8 text-primary-400" />
                                </div>

                                <h3 className="text-2xl font-display font-bold text-white mb-4">
                                    Vai embora sem resolver?
                                </h3>

                                <p className="text-gray-400 mb-2 leading-relaxed">
                                    Eu entendo. Mudar da trabalho.
                                </p>
                                <p className="text-gray-400 mb-6 leading-relaxed">
                                    Mas ficar no caos tambem.
                                </p>

                                <p className="text-sm text-gray-500 mb-8">
                                    Pelo menos descobre se o Hub faz sentido para voce. Sem compromisso.
                                </p>

                                <Button variant="primary" size="lg" glow onClick={handleCtaClick} className="w-full">
                                    Agendar Demo Rapida
                                </Button>

                                <button
                                    onClick={handleClose}
                                    className="mt-4 text-sm text-gray-500 hover:text-gray-400 transition-colors"
                                >
                                    Nao, obrigado. Prefiro continuar perdendo leads.
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
