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

        const base = "inline-flex min-h-[44px] items-center justify-center gap-2 font-bold rounded-full transition-all duration-200 active:scale-[0.97] outline-none disabled:opacity-50 disabled:pointer-events-none tracking-wide";

        const variants = {
            primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-cta hover:shadow-cta-hover",
            secondary: "bg-white hover:bg-surface-50 text-surface-800 border border-surface-200 shadow-sm",
            outline: "bg-transparent border border-white/25 hover:border-white/50 text-slate-200 hover:text-white",
            ghost: "bg-transparent hover:bg-white/10 text-slate-300 hover:text-white",
        };

        const sizes = {
            sm: "text-sm px-5 py-2.5",
            md: "text-sm px-6 py-3",
            lg: "text-base px-8 py-3.5",
        };

        return (
            <motion.button
                ref={ref}
                className={cn(base, variants[variant], sizes[size], className)}
                {...props}
            >
                {children}
            </motion.button>
        );
    }
);

Button.displayName = 'Button';
