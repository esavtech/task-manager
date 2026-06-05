/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Nunito", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        bg: "rgb(var(--color-bg) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-alt": "rgb(var(--color-surface-alt) / <alpha-value>)",
        text: "rgb(var(--color-text) / <alpha-value>)",
        "text-sub": "rgb(var(--color-text-sub) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        "accent-soft": "rgb(var(--color-accent-soft) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        success: "rgb(var(--color-success) / <alpha-value>)",
        danger: "rgb(var(--color-danger) / <alpha-value>)",
      },
      backgroundImage: {
        "app-gradient": "var(--bg-gradient)",
        "btn-gradient": "var(--btn-gradient)",
        "title-gradient": "var(--title-gradient)",
      },
      animation: {
        "pulse-mic": "pulse-mic 1.2s ease-in-out infinite",
        "fade-in": "fade-in 0.18s ease-out",
        "slide-up": "slide-up 0.24s cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "pulse-mic": {
          "0%,100%": { boxShadow: "0 6px 24px rgba(180,120,120,0.4)" },
          "50%": {
            boxShadow:
              "0 6px 32px rgba(180,120,120,0.7), 0 0 0 8px rgba(180,120,120,0.1)",
          },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
