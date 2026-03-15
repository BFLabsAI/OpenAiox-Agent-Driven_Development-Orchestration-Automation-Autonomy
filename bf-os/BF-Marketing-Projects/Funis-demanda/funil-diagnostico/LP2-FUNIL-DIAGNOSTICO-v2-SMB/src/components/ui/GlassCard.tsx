import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../utils/cn';

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    variant?: 'ghost' | 'dark' | 'glow' | 'solid' | 'luxe';
    hoverEffect?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
    ({ children, className, variant = 'dark', hoverEffect = true, ...props }, ref) => {

        const variants = {
            // Subtle dark card — sits on dark backgrounds
            ghost: "bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.16] shadow-depth-deep",
            dark:  "bg-white/[0.06] border border-white/[0.10] shadow-depth-deep",
            glow:  "bg-white/[0.06] border border-blue-500/30 shadow-cta",
            // White card — high contrast on dark backgrounds
            solid: "bg-white border border-slate-200 shadow-sm",
            luxe:  "bg-[rgba(6,12,28,0.85)] border border-white/10 shadow-depth-deep",
        };

        return (
            <motion.div
                ref={ref}
                whileHover={hoverEffect ? { y: -2, transition: { duration: 0.18 } } : {}}
                className={cn(
                    "rounded-2xl relative overflow-hidden transition-all duration-200",
                    variants[variant],
                    className
                )}
                {...props}
            >
                <div className="relative z-10 w-full h-full">
                    {children}
                </div>
            </motion.div>
        );
    }
);

GlassCard.displayName = 'GlassCard';
