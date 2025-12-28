import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          50: "#f2f6ff",
          100: "#e1ecff",
          200: "#bdd6ff",
          300: "#8fb7ff",
          400: "#5b93ff",
          500: "#2b6dff",
          600: "#0f4dff",
          700: "#0c3bdb",
          800: "#0d33aa",
          900: "#0f2e85"
        }
      }
    }
  },
  plugins: []
};

export default config;
