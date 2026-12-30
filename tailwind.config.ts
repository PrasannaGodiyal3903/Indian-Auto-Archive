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
        obsidian: "#090A0C",
        graphite: "#111316",
        surface: "#17191D",
        elevated: "#1E2127",
        ink: {
          primary: "#F4F4F4",
          secondary: "#92969E",
          muted: "#5F636B",
        },
        crimson: {
          DEFAULT: "#B73529",
          hover: "#992B21",
          muted: "rgba(183, 53, 41, 0.12)",
        },
        hairline: "rgba(255, 255, 255, 0.08)",
        "hairline-strong": "rgba(255, 255, 255, 0.16)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "Manrope", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-inter)", "Inter", "Manrope", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-inter)", "Inter", "Manrope", "system-ui", "-apple-system", "sans-serif"],
      },
      backgroundImage: {
        "studio-radial":
          "radial-gradient(ellipse 80% 55% at 50% 42%, rgba(255,255,255,0.06) 0%, rgba(9,10,12,0) 70%)",
        "vignette-bottom":
          "linear-gradient(180deg, rgba(9,10,12,0) 0%, rgba(9,10,12,0.7) 58%, #090A0C 100%)",
        "crimson-line":
          "linear-gradient(90deg, rgba(183,53,41,0) 0%, rgba(183,53,41,0.9) 50%, rgba(183,53,41,0) 0%)",
      },
    },
  },
  plugins: [],
};

export default config;
