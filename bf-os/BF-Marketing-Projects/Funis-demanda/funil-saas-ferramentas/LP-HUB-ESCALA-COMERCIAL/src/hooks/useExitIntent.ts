import { useState, useEffect, useCallback } from 'react';

interface UseExitIntentReturn {
    isExiting: boolean;
    resetExit: () => void;
}

export const useExitIntent = (enabled: boolean = true): UseExitIntentReturn => {
    const [isExiting, setIsExiting] = useState(false);

    const handleMouseLeave = useCallback((e: MouseEvent) => {
        // Only trigger when mouse leaves from the top of the page
        if (enabled && e.clientY <= 0) {
            setIsExiting(true);
        }
    }, [enabled]);

    const resetExit = useCallback(() => {
        setIsExiting(false);
    }, []);

    useEffect(() => {
        if (!enabled) return;

        document.addEventListener('mouseleave', handleMouseLeave);
        return () => document.removeEventListener('mouseleave', handleMouseLeave);
    }, [enabled, handleMouseLeave]);

    return { isExiting, resetExit };
};
