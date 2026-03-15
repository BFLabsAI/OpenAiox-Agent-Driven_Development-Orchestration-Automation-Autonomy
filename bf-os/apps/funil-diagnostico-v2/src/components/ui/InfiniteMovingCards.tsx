import React, { useEffect, useRef, useState } from 'react';

interface CardItem {
    quote: string;
    name: string;
    title: string;
    rating?: number;
}

interface InfiniteMovingCardsProps {
    items: CardItem[];
    direction?: 'left' | 'right';
    speed?: 'fast' | 'normal' | 'slow';
    pauseOnHover?: boolean;
    className?: string;
}

export const InfiniteMovingCards: React.FC<InfiniteMovingCardsProps> = ({
    items,
    direction = 'left',
    speed = 'slow',
    pauseOnHover = true,
    className = '',
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollerRef = useRef<HTMLUListElement>(null);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        if (!containerRef.current || !scrollerRef.current) return;

        // Clone items for seamless loop
        Array.from(scrollerRef.current.children).forEach((item) => {
            scrollerRef.current?.appendChild(item.cloneNode(true));
        });

        // Direction
        containerRef.current.style.setProperty(
            '--scroll-direction',
            direction === 'left' ? 'forwards' : 'reverse'
        );

        // Speed
        const durations = { fast: '20s', normal: '40s', slow: '70s' };
        containerRef.current.style.setProperty(
            '--scroll-duration',
            durations[speed]
        );

        setStarted(true);
    }, [direction, speed]);

    return (
        <div
            ref={containerRef}
            className={`relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_15%,white_85%,transparent)] ${className}`}
        >
            <ul
                ref={scrollerRef}
                className={[
                    'flex min-w-full shrink-0 gap-5 py-3 w-max flex-nowrap',
                    started ? 'animate-infinite-scroll' : '',
                    pauseOnHover ? 'hover:[animation-play-state:paused]' : '',
                ].join(' ')}
            >
                {items.map((item, idx) => (
                    <li
                        key={`${item.name}-${idx}`}
                        className="w-[360px] md:w-[440px] flex-shrink-0 relative rounded-2xl border border-white/[0.10] bg-white/[0.04] px-7 py-6 flex flex-col justify-between gap-5 hover:border-white/20 hover:bg-white/[0.06] transition-colors duration-300"
                    >
                        {/* Stars */}
                        {item.rating && (
                            <div className="flex gap-1">
                                {Array.from({ length: item.rating }).map((_, i) => (
                                    <svg key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                        )}

                        {/* Quote */}
                        <blockquote className="text-sm leading-relaxed text-slate-300 font-normal flex-grow">
                            "{item.quote}"
                        </blockquote>

                        {/* Author */}
                        <div className="flex items-center gap-3 pt-4 border-t border-white/[0.08]">
                            {/* Avatar placeholder */}
                            <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-blue-400">
                                    {item.name.charAt(0)}
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white leading-tight">{item.name}</p>
                                <p className="text-xs text-slate-500 mt-0.5 italic">{item.title}</p>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};
