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
        jarvis: {
          bg: "#060808",
          "bg-secondary": "#0A0D0D",
          surface: "#0F1313",
          card: "#131717",
          border: "rgba(255, 255, 255, 0.06)",
          "border-hover": "rgba(255, 255, 255, 0.12)",
          accent: "#E23D28",
          "accent-hover": "#F04E3A",
          "accent-muted": "rgba(226, 61, 40, 0.15)",
          "accent-subtle": "#FF6B57",
          "text-primary": "rgba(255, 255, 255, 0.93)",
          "text-secondary": "rgba(255, 255, 255, 0.50)",
          "text-muted": "rgba(255, 255, 255, 0.28)",
          sea: "#0D2B3E",
          "sea-light": "#164564",
          "sea-deep": "#071A28",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        display: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      fontSize: {
        "display-xl": ["4.5rem", { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "700" }],
        "display-lg": ["3.5rem", { lineHeight: "1.08", letterSpacing: "-0.025em", fontWeight: "700" }],
        "display-md": ["2.5rem", { lineHeight: "1.12", letterSpacing: "-0.02em", fontWeight: "600" }],
        "display-sm": ["1.875rem", { lineHeight: "1.2", letterSpacing: "-0.015em", fontWeight: "600" }],
        "body-lg": ["1.125rem", { lineHeight: "1.7", fontWeight: "400" }],
        "body": ["0.9375rem", { lineHeight: "1.65", fontWeight: "400" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.6", fontWeight: "400" }],
        "caption": ["0.75rem", { lineHeight: "1.5", fontWeight: "500" }],
        "micro": ["0.6875rem", { lineHeight: "1.4", fontWeight: "500" }],
      },
      borderRadius: { "2xl": "1rem", "3xl": "1.25rem", "4xl": "1.5rem" },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out",
        "slide-up": "slideUp 0.6s ease-out",
        "marquee": "marquee 35s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        "typing": "typing 1.5s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "wave": "wave 8s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        marquee: { "0%": { transform: "translateX(0%)" }, "100%": { transform: "translateX(-50%)" } },
        pulseSoft: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.4" } },
        typing: { "0%": { opacity: "0.3" }, "50%": { opacity: "1" }, "100%": { opacity: "0.3" } },
        float: { "0%, 100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-12px)" } },
        wave: { "0%, 100%": { transform: "translateY(0) rotate(0deg)" }, "25%": { transform: "translateY(-6px) rotate(1deg)" }, "75%": { transform: "translateY(6px) rotate(-1deg)" } },
      },
    },
  },
  plugins: [],
};
export default config;
