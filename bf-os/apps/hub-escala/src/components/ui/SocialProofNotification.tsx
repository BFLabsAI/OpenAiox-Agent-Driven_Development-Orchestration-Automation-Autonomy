import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck } from 'lucide-react';

const socialProofData = [
    { name: "Marcos", city: "Sao Paulo", action: "agendou uma demo" },
    { name: "Ana", city: "Rio de Janeiro", action: "implementou o Hub" },
    { name: "Pedro", city: "Belo Horizonte", action: "agendou uma demo" },
    { name: "Julia", city: "Curitiba", action: "agendou uma demo" },
    { name: "Lucas", city: "Porto Alegre", action: "implementou o Hub" },
    { name: "Carla", city: "Salvador", action: "agendou uma demo" },
    { name: "Rafael", city: "Fortaleza", action: "agendou uma demo" },
    { name: "Fernanda", city: "Recife", action: "implementou o Hub" },
];

export const SocialProofNotification = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentProof, setCurrentProof] = useState(socialProofData[0]);
    const [index, setIndex] = useState(0);

    useEffect(() => {
        // Show first notification after 10 seconds
        const initialTimeout = setTimeout(() => {
            setIsVisible(true);
            setCurrentProof(socialProofData[0]);
        }, 10000);

        return () => clearTimeout(initialTimeout);
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        // Hide after 5 seconds
        const hideTimeout = setTimeout(() => {
            setIsVisible(false);
        }, 5000);

        return () => clearTimeout(hideTimeout);
    }, [isVisible]);

    useEffect(() => {
        // Show new notification every 45 seconds
        const interval = setInterval(() => {
            setIndex((prev) => {
                const newIndex = (prev + 1) % socialProofData.length;
                setCurrentProof(socialProofData[newIndex]);
                return newIndex;
            });
            setIsVisible(true);
        }, 45000);

        return () => clearInterval(interval);
    }, []);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, x: -50, y: 0 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="fixed bottom-24 left-4 z-40 max-w-xs"
                >
                    <div className="bg-dark-800/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-500/20 rounded-full flex items-center justify-center shrink-0 border border-primary-500/30">
                            <UserCheck className="w-5 h-5 text-primary-400" />
                        </div>
                        <div className="text-sm">
                            <span className="text-white font-medium">{currentProof.name}</span>
                            <span className="text-gray-400"> de </span>
                            <span className="text-gray-300">{currentProof.city}</span>
                            <br />
                            <span className="text-primary-400">{currentProof.action}</span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
