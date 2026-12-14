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
          primary: "#1E2973",     // Corporate Deep Navy (from "Mohanlal & Sons" wordmark)
          secondary: "#147EB3",   // Maritime Trade Blue (from globe & "M" emblem)
          accent: "#8DC640",      // Agro Leaf Green (from leaf arrow & "S" emblem)
          surface: "#FFFFFF",     // Crisp White
          bg: "#F5F8FC",          // Light Cool Canvas Background
          light: "#EBF2F7",       // Soft Sky-Slate Tint
          dark: "#161F38",        // Deep Navy Ink Text
          muted: "#55637A",       // Slate Grey Secondary Text
          border: "#DCE4EE",      // Cool Slate Border
          success: "#4D8A16",     // Agro Leaf Success Green
          error: "#DC2626",       // Error Red
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(30, 41, 115, 0.06), 0 1px 2px -1px rgba(30, 41, 115, 0.05)",
        card: "0 4px 6px -1px rgba(30, 41, 115, 0.08), 0 2px 4px -2px rgba(30, 41, 115, 0.05)",
        elevated: "0 10px 15px -3px rgba(30, 41, 115, 0.1), 0 4px 6px -4px rgba(30, 41, 115, 0.05)",
        gold: "0 0 18px -2px rgba(141, 198, 64, 0.35)",
      },
      borderRadius: {
        sm: "0.25rem",
        DEFAULT: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
      },
    },
  },
  plugins: [],
};
export default config;

