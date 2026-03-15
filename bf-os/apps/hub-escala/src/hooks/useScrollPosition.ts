import { useState, useEffect, useCallback } from 'react';

interface UseScrollPositionReturn {
    scrollY: number;
    scrollPercent: number;
    isScrolled: boolean;
    scrollToTop: () => void;
    scrollToElement: (id: string) => void;
}

export const useScrollPosition = (threshold: number = 100): UseScrollPositionReturn => {
    const [scrollY, setScrollY] = useState(0);
    const [scrollPercent, setScrollPercent] = useState(0);

    const handleScroll = useCallback(() => {
        const currentScrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (currentScrollY / docHeight) * 100 : 0;

        setScrollY(currentScrollY);
        setScrollPercent(percent);
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Initial call
        return () => window.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    const scrollToTop = useCallback(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const scrollToElement = useCallback((id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }, []);

    return {
        scrollY,
        scrollPercent,
        isScrolled: scrollY > threshold,
        scrollToTop,
        scrollToElement
    };
};
