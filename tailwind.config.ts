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
        brand: {
          sky: "#51C3FF",
          "sky-dark": "#0876AE",
          "sky-deep": "#055B88",
          "sky-soft": "#E6F5FC",
          gold: "#F3AF01",
          "gold-dark": "#C88E00",
          "gold-soft": "#FFF4CF",
        },
        surface: {
          DEFAULT: "#F4FAFD",
          subtle: "#EEF6FA",
          card: "#FFFFFF",
        },
        text: {
          primary: "#132331",
          muted: "#64748B",
        },
        border: "#E1EFF6",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "sans-serif"],
        serif: ["var(--font-sans)", "Plus Jakarta Sans", "sans-serif"],
      },
      boxShadow: {
        xs: "0 2px 8px -2px rgba(8, 118, 174, 0.06)",
        soft: "0 8px 24px -6px rgba(8, 118, 174, 0.10)",
        card: "0 4px 18px -4px rgba(19, 35, 49, 0.06)",
        float: "0 14px 32px -6px rgba(8, 118, 174, 0.18)",
      },
      borderRadius: {
        lg: "1.25rem",
        xl: "1.5rem",
        "2xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
