import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        clawdos: {
          bg: "#050505",
          "bg-secondary": "#0A0A0E",
          surface: "#101015",
          card: "#15151C",
          border: "rgba(255, 255, 255, 0.06)",
          "border-hover": "rgba(255, 255, 255, 0.12)",
          // Primary: Lobster Red
          accent: "#E23D28",
          "accent-hover": "#F04E3A",
          "accent-muted": "rgba(226, 61, 40, 0.15)",
          "accent-subtle": "#FF6B57",
          // Secondary: Sea Blue
          sea: "#2AA5DC",
          "sea-deep": "#1B6B93",
          "sea-light": "#5BC0EB",
          "sea-muted": "rgba(42, 165, 220, 0.15)",
          // Text
          "text-primary": "rgba(255, 255, 255, 0.95)",
          "text-secondary": "rgba(255, 255, 255, 0.55)",
          "text-muted": "rgba(255, 255, 255, 0.30)",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        apple: ["-apple-system", "BlinkMacSystemFont", '"SF Pro Display"', '"SF Pro Text"', '"Helvetica Neue"', "system-ui", "sans-serif"],
        display: ['"Inter"', "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', "Georgia", "Cambria", "serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      fontSize: {
        /* ClawPilot-level massive headings */
        "hero": ["5.5rem", { lineHeight: "1.0", letterSpacing: "-0.045em", fontWeight: "800" }],
        "hero-mobile": ["3.25rem", { lineHeight: "1.04", letterSpacing: "-0.04em", fontWeight: "800" }],
        "display-xl": ["4rem", { lineHeight: "1.04", letterSpacing: "-0.04em", fontWeight: "800" }],
        "display-lg": ["3rem", { lineHeight: "1.08", letterSpacing: "-0.035em", fontWeight: "700" }],
        "display-md": ["2.25rem", { lineHeight: "1.12", letterSpacing: "-0.03em", fontWeight: "700" }],
        "display-sm": ["1.75rem", { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "600" }],
        "body-xl": ["1.25rem", { lineHeight: "1.65", fontWeight: "400" }],
        "body-lg": ["1.125rem", { lineHeight: "1.7", fontWeight: "400" }],
        "body": ["0.9375rem", { lineHeight: "1.65", fontWeight: "400" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.6", fontWeight: "400" }],
        "caption": ["0.75rem", { lineHeight: "1.5", fontWeight: "500" }],
        "micro": ["0.6875rem", { lineHeight: "1.4", fontWeight: "500" }],
      },
      borderRadius: { "2xl": "0.875rem", "3xl": "1rem", "4xl": "1.25rem" },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out",
        "slide-up": "slideUp 0.6s ease-out",
        "marquee": "marquee 40s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        "typing-dot": "typingDot 1.4s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        marquee: { "0%": { transform: "translateX(0%)" }, "100%": { transform: "translateX(-50%)" } },
        pulseSoft: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.4" } },
        typingDot: { "0%, 60%, 100%": { opacity: "0.2", transform: "translateY(0)" }, "30%": { opacity: "1", transform: "translateY(-4px)" } },
      },
    },
  },
  plugins: [],
};

export default config;
