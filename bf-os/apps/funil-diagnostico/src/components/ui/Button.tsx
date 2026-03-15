import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../utils/cn';

interface ButtonProps extends HTMLMotionProps<"button"> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    glow?: boolean;
    children: React.ReactNode;
    className?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ children, variant = 'primary', size = 'md', glow = false, className, ...props }, ref) => {

        const baseStyles = "inline-flex items-center justify-center font-medium rounded-full transition-all duration-300 active:scale-[0.98] outline-none disabled:opacity-50 disabled:pointer-events-none relative overflow-hidden group tracking-wide";

        const variants = {
            primary: "bg-[#00E5FF] hover:bg-[#00B8D9] text-[#020617] shadow-[0_4px_24px_-4px_rgba(0,229,255,0.5)] border border-[#00B8D9] font-semibold",
            secondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-sm",
            outline: "bg-transparent border border-white/20 hover:border-white/40 hover:bg-white/5 text-white",
            ghost: "bg-transparent hover:bg-white/5 text-gray-400 hover:text-white",
        };

        const sizes = {
            sm: "text-xs px-4 py-1.5",
            md: "text-sm px-6 py-2.5",
            lg: "text-base px-8 py-3.5",
        };

        return (
            <motion.button
                ref={ref}
                className={cn(baseStyles, variants[variant], sizes[size], className)}
                {...props}
            >
                {/* Optional intense glow effect specifically for the CTA elements */}
                {glow && variant === 'primary' && (
                    <div className="absolute inset-0 block rounded-full bg-cyan-400 blur-md opacity-0 group-hover:opacity-40 transition-opacity duration-300 -z-10 animate-pulse" />
                )}

                {/* Shine effect over the button */}
                <div className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-shine rounded-full pointer-events-none" />

                <span className="relative z-10 flex items-center justify-center gap-2">
                    {children}
                </span>
            </motion.button>
        );
    }
);

Button.displayName = 'Button';
