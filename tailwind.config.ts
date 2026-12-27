import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    // Panes have square corners. The one curve in the house is the round head
    // of a window (see .arch in globals.css); "full" is for dots and faces.
    borderRadius: { none: "0", sm: "0", DEFAULT: "0", md: "0", lg: "0", xl: "0", "2xl": "0", "3xl": "0", full: "9999px" },
    extend: {
      // Small print is still print people have to read.
      fontSize: { xs: ["0.875rem", { lineHeight: "1.3rem" }], sm: ["0.9375rem", { lineHeight: "1.45rem" }] },
      colors: {
        // The ink palette is driven by CSS variables defined in globals.css.
        // In dark mode the scale is flipped so existing classes (bg-ink-50,
        // text-ink-900, border-ink-200, etc.) automatically get the right
        // value without code changes.
        ink: {
          50: "rgb(var(--ink-50) / <alpha-value>)",
          100: "rgb(var(--ink-100) / <alpha-value>)",
          200: "rgb(var(--ink-200) / <alpha-value>)",
          300: "rgb(var(--ink-300) / <alpha-value>)",
          400: "rgb(var(--ink-400) / <alpha-value>)",
          500: "rgb(var(--ink-500) / <alpha-value>)",
          600: "rgb(var(--ink-600) / <alpha-value>)",
          700: "rgb(var(--ink-700) / <alpha-value>)",
          800: "rgb(var(--ink-800) / <alpha-value>)",
          900: "rgb(var(--ink-900) / <alpha-value>)",
        },
        // Card surfaces — light theme: pure white. Dark theme: lifted warm ink.
        card: {
          DEFAULT: "rgb(var(--card) / <alpha-value>)",
          subtle: "rgb(var(--card-subtle) / <alpha-value>)",
        },
        flame: {
          50: "rgb(var(--flame-50) / <alpha-value>)",
          100: "rgb(var(--flame-100) / <alpha-value>)",
          200: "rgb(var(--flame-200) / <alpha-value>)",
          300: "rgb(var(--flame-300) / <alpha-value>)",
          400: "rgb(var(--flame-400) / <alpha-value>)",
          500: "rgb(var(--flame-500) / <alpha-value>)",
          600: "rgb(var(--flame-600) / <alpha-value>)",
          700: "rgb(var(--flame-700) / <alpha-value>)",
          800: "rgb(var(--flame-800) / <alpha-value>)",
          900: "rgb(var(--flame-900) / <alpha-value>)",
        },
        // Night — a surface that stays deep in BOTH themes (hero bands, the
        // tab bar's active pill, feature cards). Never flips.
        night: {
          DEFAULT: "rgb(var(--night) / <alpha-value>)",
          soft: "rgb(var(--night-soft) / <alpha-value>)",
          line: "rgb(var(--night-line) / <alpha-value>)",
        },
        // The logo's gold — hairlines, ornaments, quiet emphasis.
        gold: {
          DEFAULT: "rgb(var(--gold) / <alpha-value>)",
          bright: "rgb(var(--gold-bright) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-serif)", "ui-serif", "Georgia", "serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      // No soft shadows: things are set in lead, not floating.
      boxShadow: { sm: "none", DEFAULT: "none", md: "none", lg: "none", xl: "none", "2xl": "none", soft: "none", lift: "none", glow: "none", sheet: "none" },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 0.8, 0.3, 1)",
        spring: "cubic-bezier(0.34, 1.4, 0.5, 1)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-up": "slideUp 0.5s cubic-bezier(0.22, 0.8, 0.3, 1) forwards",
        "scale-in": "scaleIn 0.22s cubic-bezier(0.22, 0.8, 0.3, 1) both",
        "sheet-up": "sheetUp 0.32s cubic-bezier(0.22, 0.8, 0.3, 1) both",
        "drop-in": "dropIn 0.22s cubic-bezier(0.22, 0.8, 0.3, 1) both",
        float: "float 9s ease-in-out infinite",
        "float-slow": "float 14s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        marquee: "marquee 48s linear infinite",
        "pulse-soft": "pulseSoft 3.2s ease-in-out infinite",
        ember: "ember 7s ease-in infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        sheetUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        dropIn: {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -14px, 0)" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        ember: {
          "0%": { transform: "translate3d(0, 0, 0) scale(1)", opacity: "0" },
          "12%": { opacity: "0.9" },
          "100%": { transform: "translate3d(var(--drift, 20px), -70vh, 0) scale(0.3)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
