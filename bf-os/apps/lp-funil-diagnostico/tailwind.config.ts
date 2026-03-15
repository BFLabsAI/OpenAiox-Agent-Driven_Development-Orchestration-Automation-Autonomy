import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary (Azul - da paleta original BF Labs)
        primary: {
          900: "#000033",
          800: "#001F3F",
          700: "#0A2A4A",
          600: "#004080",
          500: "#0066FF",
          400: "#4F81BD",
          300: "#66B2FF",
          200: "#99CCFF",
          100: "#E6F0FF",
        },
        // Accent (Ciano - da paleta original)
        accent: {
          500: "#40E0D0",
          300: "#7FDFDA",
          100: "#E6FFFA",
        },
        // CTA Colors (Recomendados para conversao)
        cta: {
          700: "#CC5500",
          600: "#E65C00",
          500: "#FF6B00",
          400: "#FF8533",
          300: "#FF9F66",
          100: "#FFF0E6",
        },
        // Neutral
        neutral: {
          900: "#1A1A2E",
          800: "#2D2D44",
          700: "#404059",
          600: "#59596F",
          500: "#737389",
          400: "#8C8CA3",
          300: "#B5B5C4",
          200: "#E5E5EC",
          100: "#F5F5F8",
          50: "#FAFAFC",
          white: "#FFFFFF",
        },
        // Semantic
        success: {
          500: "#10B981",
          100: "#D1FAE5",
        },
        error: {
          500: "#EF4444",
          100: "#FEE2E2",
        },
        warning: {
          500: "#F59E0B",
          100: "#FEF3C7",
        },
        info: {
          500: "#0066FF",
          100: "#E6F0FF",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      fontSize: {
        display: "clamp(2rem, 5vw + 1rem, 3.5rem)",
        h1: "clamp(1.75rem, 4vw + 0.5rem, 3rem)",
        h2: "clamp(1.5rem, 3vw + 0.5rem, 2.25rem)",
        h3: "clamp(1.25rem, 2.5vw + 0.5rem, 1.75rem)",
        h4: "clamp(1.125rem, 2vw + 0.5rem, 1.5rem)",
        h5: ["1.25rem", { lineHeight: "1.35" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        body: ["1rem", { lineHeight: "1.6" }],
        "body-sm": ["0.875rem", { lineHeight: "1.5" }],
        caption: ["0.75rem", { lineHeight: "1.4" }],
        overline: ["0.6875rem", { lineHeight: "1.5", letterSpacing: "0.1em" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "24": "6rem",
        "28": "7rem",
        "30": "7.5rem",
        "32": "8rem",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "24px",
      },
      boxShadow: {
        sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        DEFAULT: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        cta: "0 4px 14px 0 rgba(255, 107, 0, 0.39)",
        card: "0 4px 20px rgba(0, 31, 63, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "fade-in-up": "fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in-down": "fadeInDown 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "slide-up": "slideUp 0.5s ease-out",
        "slide-down": "slideDown 0.3s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "bounce": "bounce 2s infinite",
        "scroll": "scroll 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInDown: {
          "0%": { opacity: "0", transform: "translateY(-20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 10px #40E0D0" },
          "50%": { opacity: "0.6", boxShadow: "0 0 20px #40E0D0, 0 0 40px #40E0D0" },
        },
        bounce: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(10px)" },
        },
        scroll: {
          "0%, 100%": { opacity: "1", transform: "translateY(0)" },
          "50%": { opacity: "0.3", transform: "translateY(8px)" },
        },
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
        "out-back": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
    },
  },
  plugins: [],
};

export default config;
