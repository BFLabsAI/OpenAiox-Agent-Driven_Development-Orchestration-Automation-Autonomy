import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '../../utils/cn';

interface Option {
    value: string;
    label: string;
}

interface FormFieldProps {
    label: string;
    type: 'text' | 'email' | 'tel' | 'radio' | 'select';
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    error?: string;
    options?: Option[];
    placeholder?: string;
    microcopy?: string;
    required?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
    label,
    type,
    name,
    value,
    onChange,
    error,
    options,
    placeholder,
    microcopy,
    required = false
}) => {
    const isValid = value && !error;
    const showCheck = type === 'text' || type === 'email' || type === 'tel';

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
                {label}
                {required && <span className="text-cta-orange ml-1">*</span>}
            </label>

            {microcopy && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Info className="w-3 h-3" />
                    <span>{microcopy}</span>
                </div>
            )}

            {type === 'radio' && options && (
                <div className="space-y-2">
                    {options.map((option) => (
                        <label
                            key={option.value}
                            className={cn(
                                "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200",
                                value === option.value
                                    ? "bg-primary-500/10 border-primary-500/40 text-white"
                                    : "bg-white/[0.02] border-white/10 hover:border-white/20 text-gray-400"
                            )}
                        >
                            <input
                                type="radio"
                                name={name}
                                value={option.value}
                                checked={value === option.value}
                                onChange={onChange}
                                className="sr-only"
                            />
                            <div className={cn(
                                "w-4 h-4 rounded-full border-2 transition-all",
                                value === option.value
                                    ? "bg-primary-500 border-primary-500"
                                    : "border-gray-600"
                            )}>
                                {value === option.value && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-full h-full rounded-full bg-primary-400 flex items-center justify-center"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                    </motion.div>
                                )}
                            </div>
                            <span className="text-sm">{option.label}</span>
                        </label>
                    ))}
                </div>
            )}

            {type === 'select' && options && (
                <div className="relative">
                    <select
                        name={name}
                        value={value}
                        onChange={onChange}
                        className={cn(
                            "w-full px-4 py-3 rounded-xl bg-white/[0.02] border text-white text-sm appearance-none cursor-pointer transition-all duration-200",
                            error
                                ? "border-cta-red"
                                : isValid
                                    ? "border-primary-500/40"
                                    : "border-white/10 hover:border-white/20"
                        )}
                    >
                        <option value="" disabled className="bg-dark-800">
                            {placeholder || "Selecione..."}
                        </option>
                        {options.map((option) => (
                            <option key={option.value} value={option.value} className="bg-dark-800">
                                {option.label}
                            </option>
                        ))}
                    </select>
                    {showCheck && isValid && (
                        <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                    )}
                </div>
            )}

            {(type === 'text' || type === 'email' || type === 'tel') && (
                <div className="relative">
                    <input
                        type={type}
                        name={name}
                        value={value}
                        onChange={onChange}
                        placeholder={placeholder}
                        className={cn(
                            "w-full px-4 py-3 rounded-xl bg-white/[0.02] border text-white text-sm placeholder-gray-500 transition-all duration-200",
                            error
                                ? "border-cta-red"
                                : isValid
                                    ? "border-primary-500/40"
                                    : "border-white/10 hover:border-white/20 focus:border-primary-500/40"
                        )}
                    />
                    {showCheck && isValid && (
                        <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                    )}
                </div>
            )}

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2 text-cta-red text-xs"
                    >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
