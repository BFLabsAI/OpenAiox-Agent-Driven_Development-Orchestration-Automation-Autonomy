/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // ── Single background scale — all sections use these ──────────
                // bg-ink-900 = darkest (hero, footer)
                // bg-ink-800 = base (most sections)
                // bg-ink-700 = slightly lighter card backgrounds
                ink: {
                    950: '#060D18',
                    900: '#0A1525',
                    800: '#0D1B30',
                    700: '#102040',
                    600: '#142952',
                },
                // ── Keep all original tokens so every component still works ──
                midnight: {
                    50:  '#f2f6ff',
                    100: '#e0e8ff',
                    200: '#b5c5ff',
                    300: '#8aa0ff',
                    400: '#5e79ff',
                    500: '#304bff',
                    600: '#2439d1',
                    700: '#1926a0',
                    800: '#0D1B30',  // aligned to ink-800
                    900: '#0A1525',  // aligned to ink-900
                },
                horizon: {
                    50:  '#f9f7ff',
                    100: '#f1edff',
                    200: '#dfd1ff',
                    300: '#c6b1ff',
                    400: '#ab8bff',
                    500: '#7c5cff',
                    600: '#5c3fd1',
                    700: '#4029a0',
                    800: '#2f1b7a',
                    900: '#1b124f',
                },
                primary: {
                    50:  '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',  // clean blue — single CTA color
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                accent: {
                    50:  '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',  // same as primary.500 — one CTA color
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                },
                surface: {
                    50:  '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                navy: {
                    900: '#0A1525',
                    800: '#0D1B30',
                    700: '#142952',
                },
                cyan: {
                    400: '#60a5fa',
                    500: '#3b82f6',
                    900: '#1e3a8a',
                },
                electric: '#3b82f6',
            },
            fontFamily: {
                sans: ['Manrope', 'sans-serif'],
                display: ['Sora', 'Manrope', 'sans-serif'],
            },
            boxShadow: {
                'glow-soft':  '0 0 48px rgba(59,130,246,0.22)',
                'depth-deep': '0 24px 64px rgba(0,0,0,0.5)',
                'card':       '0 1px 3px rgba(0,0,0,0.12)',
                'cta':        '0 4px 24px rgba(59,130,246,0.35)',
                'cta-hover':  '0 6px 36px rgba(59,130,246,0.50)',
            },
            backgroundImage: {
                'warm-gradient': 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
            },
        },
    },
    plugins: [],
}
