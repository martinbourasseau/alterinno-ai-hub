import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#202124",
        muted: "#73777C",
        line: "#E8E9E8",
        mist: "#F4F5F4",
        paper: "#FAFAF9",
        teal: { DEFAULT: "#40BFC0", ink: "#1F8A8B", soft: "#E8F6F6" },
        sun: { DEFAULT: "#FFD333", ink: "#8A6A00", soft: "#FFF8DC" },
        berry: { DEFAULT: "#C5234E", soft: "#FBEAEE" },
      },
      fontFamily: {
        display: ["Archivo", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(32,33,36,0.04), 0 1px 1px rgba(32,33,36,0.02)",
        float: "0 12px 40px -12px rgba(32,33,36,0.18), 0 2px 6px rgba(32,33,36,0.05)",
      },
      borderRadius: { xl2: "14px" },
    },
  },
  plugins: [],
};
export default config;
