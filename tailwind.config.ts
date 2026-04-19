import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ===== Editorial (new brand) =====
        // Ink / paper — warm-brown neutrals
        ink: {
          50: "#F7F4EC",
          100: "#F0ECE2",
          150: "#E8E3D8",
          200: "#DDD8CE",
          300: "#BDB7AC",
          400: "#9A9388",
          500: "#7A7468",
          600: "#5C574D",
          700: "#3D3A32",
          800: "#2A2720",
          900: "#1A1814",
          950: "#0B0A08",
        },
        paper: {
          DEFAULT: "#FAF7F0",
          pure: "#FDFBF5",
        },
        // Oxblood — primary accent
        oxblood: {
          50: "#FBEDED",
          100: "#F7DCDC",
          200: "#EFBABA",
          300: "#DC8585",
          400: "#C25454",
          500: "#A03535",
          600: "#852828",
          700: "#6B1D1D",
          800: "#521414",
          900: "#3D0E0E",
        },
        // Semantic — risk / info
        risk: {
          high: "#8B1A1A",
          "high-bg": "#F7E5E5",
          med: "#8A6A1F",
          "med-bg": "#F5ECD4",
          low: "#2F5D3A",
          "low-bg": "#E3EDDF",
        },
        info: {
          DEFAULT: "#1E4A7A",
          bg: "#E2ECF5",
        },

        // ===== Legacy aliases (keeps /v1 fallback renderable) =====
        navy: "#0f172a",
        accent: "#d97706",
        "accent-light": "#fef3c7",
        secondary: "#0d9488",
      },
      fontFamily: {
        display: ["var(--font-display)", "Newsreader", "Georgia", "serif"],
        sans: ["var(--font-body)", "Geist", "Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
        serif: ["var(--font-display)", "Newsreader", "Georgia", "serif"],
      },
      fontSize: {
        "t-caption": ["11px", { lineHeight: "1.3", letterSpacing: "0.12em" }],
        "t-xs": ["12.5px", { lineHeight: "1.45" }],
        "t-small": ["14px", { lineHeight: "1.5" }],
        "t-body": ["16px", { lineHeight: "1.55" }],
        "t-body-lg": ["18px", { lineHeight: "1.55" }],
        "t-h4": ["18px", { lineHeight: "1.3" }],
        "t-h3": ["22px", { lineHeight: "1.2" }],
      },
      borderRadius: {
        "r-0": "0",
        "r-1": "2px",
        "r-2": "4px",
        "r-3": "6px",
        "r-4": "8px",
        "r-6": "12px",
      },
      boxShadow: {
        // Editorial — very subtle
        "sh-1": "0 1px 0 rgb(26 24 20 / 0.04)",
        "sh-2": "0 1px 2px rgb(26 24 20 / 0.06), 0 1px 0 rgb(26 24 20 / 0.03)",
        "sh-3": "0 4px 10px -2px rgb(26 24 20 / 0.08), 0 2px 4px rgb(26 24 20 / 0.04)",
        "sh-4": "0 12px 30px -8px rgb(26 24 20 / 0.14), 0 4px 10px rgb(26 24 20 / 0.06)",

        // Legacy (keeps /v1 renderable)
        card: "0 1px 3px 0 rgb(0 0 0 / 0.04), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        "card-hover": "0 4px 12px -2px rgb(0 0 0 / 0.08), 0 2px 6px -2px rgb(0 0 0 / 0.04)",
        modal: "0 20px 60px -12px rgb(0 0 0 / 0.15), 0 8px 20px -8px rgb(0 0 0 / 0.1)",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
