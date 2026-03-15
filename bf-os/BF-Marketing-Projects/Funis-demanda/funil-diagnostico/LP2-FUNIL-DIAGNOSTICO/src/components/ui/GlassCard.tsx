import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../utils/cn';

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    variant?: 'ghost' | 'dark' | 'glow' | 'solid';
    hoverEffect?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
    ({ children, className, variant = 'dark', hoverEffect = true, ...props }, ref) => {

        const variants = {
            ghost: "bg-white/[0.01] border border-white/[0.05] hover:border-white/[0.1]",
            dark: "bg-gradient-to-b from-white/[0.04] to-transparent border border-white/[0.08]",
            glow: "bg-gradient-to-b from-[#00E5FF]/[0.05] to-transparent border border-[#00E5FF]/[0.15] shadow-[inset_0_0_20px_rgba(0,229,255,0.05)]",
            solid: "bg-[#050B14] border border-white/[0.08]",
        };

        return (
            <motion.div
                ref={ref}
                whileHover={hoverEffect ? { y: -2, transition: { duration: 0.2 } } : {}}
                className={cn(
                    "backdrop-blur-sm rounded-2xl relative overflow-hidden transition-all duration-300",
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
