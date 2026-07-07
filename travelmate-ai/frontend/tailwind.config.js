/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: "#F6F1E4",
        ink: "#1E2A26",
        teal: "#235B5B",
        marigold: "#D9992E",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Public Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
