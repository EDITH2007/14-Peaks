import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0F1A",
        foreground: "#F4F7FA",
        night: {
          sky: "#0B0F1A",
          surface: "#111827",
        },
        ice: "#F4F7FA",
        glacier: {
          deep: "#2E6E8E",
          bright: "#6FB8D9",
        },
        alpenglow: {
          amber: "#E8A75C",
          rose: "#D97A6C",
        },
        risk: "#B4483E",
      },
      fontFamily: {
        bebas: ["var(--font-bebas)", "sans-serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "0.4" },
        }
      },
      animation: {
        "spin-slow": "spin 60s linear infinite",
        "float": "float 8s ease-in-out infinite",
        "pulse-slow": "pulseSlow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
