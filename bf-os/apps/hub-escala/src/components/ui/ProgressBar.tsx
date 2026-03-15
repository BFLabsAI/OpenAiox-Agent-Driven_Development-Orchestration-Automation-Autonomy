import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface ProgressBarProps {
    currentStep: number;
    totalSteps: number;
    className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
    currentStep,
    totalSteps,
    className
}) => {
    const progress = (currentStep / totalSteps) * 100;

    return (
        <div className={cn("w-full", className)}>
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Etapa {currentStep} de {totalSteps}</span>
                <span className="text-sm text-primary-400 font-medium">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                />
            </div>
            <div className="flex justify-between mt-2">
                {Array.from({ length: totalSteps }, (_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "w-8 h-1 rounded-full transition-all duration-300",
                            i < currentStep ? "bg-primary-500" : "bg-dark-700"
                        )}
                    />
                ))}
            </div>
        </div>
    );
};
