/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1F3A68",
          50: "#EEF2F8",
          100: "#D8E0EE",
          500: "#2A4D85",
          600: "#1F3A68",
          700: "#142745",
          800: "#0D1B30",
        },
      },
    },
  },
  plugins: [],
};
