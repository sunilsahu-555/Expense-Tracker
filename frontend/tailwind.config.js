/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#EEF2F9",
          100: "#D7E0EF",
          500: "#2C4670",
          600: "#1D3355",
          700: "#152641",
        },
        ink: {
          900: "#1A2035",
          700: "#2A3142",
          500: "#5B6478",
          300: "#9AA2B4",
        },
        surface: "#FAFAF7",
        card: "#FFFFFF",
        income: "#4A7C59",
        expense: "#B4534A",
        warn: "#C08A3E",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
