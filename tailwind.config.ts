import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#0A0A0A",
        surface: "#111111",
        ink: {
          DEFAULT: "#F5F5F5",
          soft: "#A3A3A3",
          faint: "#8A8A8A",
        },
        line: "#262626",
        accent: {
          DEFAULT: "#FFFFFF",
          soft: "#E5E5E5",
          wash: "#171717",
        },
        gold: "#F5F5F5",
        destructive: "#FF6B6B",
      },
      fontFamily: {
        serif: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Inter",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Inter",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: ["'SF Mono'", "'IBM Plex Mono'", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      letterSpacing: {
        label: "0.14em",
      },
      maxWidth: {
        shell: "1200px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.4)",
        pop: "0 12px 32px rgba(0,0,0,0.65)",
      },
    },
  },
  plugins: [],
};

export default config;
