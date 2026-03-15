import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import { FormField } from './FormField';
import { Button } from './Button';
import { formSteps, formFields, getInitialFormData } from '../../data/formData';

interface MultiStepFormProps {
    onSubmit?: (data: Record<string, string>) => void;
}

export const MultiStepForm: React.FC<MultiStepFormProps> = ({ onSubmit }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState(getInitialFormData);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const totalSteps = formSteps.length;

    const currentStepConfig = formSteps.find(s => s.id === currentStep);
    const currentFields = formFields.filter(f => currentStepConfig?.fields.includes(f.name));

    const updateFormData = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when field is updated
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validateStep = (): boolean => {
        const newErrors: Record<string, string> = {};

        currentFields.forEach(field => {
            if (field.required && !formData[field.name]) {
                newErrors[field.name] = 'Este campo e obrigatorio';
            }
            if (field.type === 'email' && formData[field.name]) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(formData[field.name])) {
                    newErrors[field.name] = 'Por favor, insira um email valido';
                }
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep()) {
            if (currentStep < totalSteps) {
                setCurrentStep(prev => prev + 1);
            }
        }
    };

    const handlePrev = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateStep()) {
            onSubmit?.(formData);
            // Here you would typically send data to your backend
            console.log('Form submitted:', formData);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        updateFormData(e.target.name, e.target.value);
    };

    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0
        }),
        center: {
            x: 0,
            opacity: 1
        },
        exit: (direction: number) => ({
            x: direction < 0 ? 300 : -300,
            opacity: 0
        })
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Progress Bar */}
            <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />

            {/* Step Title */}
            <div className="text-center">
                <h3 className="text-xl font-display font-bold text-white mb-1">
                    {currentStepConfig?.title}
                </h3>
                <p className="text-sm text-gray-400">
                    {currentStepConfig?.subtitle}
                </p>
            </div>

            {/* Form Fields */}
            <div className="overflow-hidden">
                <AnimatePresence mode="wait" custom={currentStep}>
                    <motion.div
                        key={currentStep}
                        custom={currentStep}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="space-y-6"
                    >
                        {currentFields.map(field => (
                            <FormField
                                key={field.name}
                                label={field.label}
                                type={field.type}
                                name={field.name}
                                value={formData[field.name]}
                                onChange={handleChange}
                                error={errors[field.name]}
                                options={field.options}
                                placeholder={field.placeholder}
                                microcopy={field.microcopy}
                                required={field.required}
                            />
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={handlePrev}
                    className={currentStep === 1 ? 'invisible' : ''}
                >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Anterior
                </Button>

                {currentStep < totalSteps ? (
                    <Button type="button" variant="emerald" onClick={handleNext}>
                        Proximo
                        <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                ) : (
                    <Button type="submit" variant="primary" glow>
                        <Send className="w-4 h-4 mr-2" />
                        Agendar Minha Demo Direcionada
                    </Button>
                )}
            </div>
        </form>
    );
};
