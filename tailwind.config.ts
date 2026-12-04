import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF8F2",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#171614",
          soft: "#57534A",
          faint: "#8C8677",
        },
        line: "#E3DDCF",
        accent: {
          DEFAULT: "#1E4A3C",
          soft: "#2F6A55",
          wash: "#EDF1EC",
        },
        gold: "#A98A55",
        destructive: "#9B2C2C",
      },
      fontFamily: {
        serif: ["Georgia", "'Iowan Old Style'", "'Times New Roman'", "Times", "serif"],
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
        card: "0 1px 0 rgba(23,22,20,0.02), 0 12px 28px -24px rgba(23,22,20,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
