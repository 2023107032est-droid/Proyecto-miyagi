/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { red: "#D62828", orange: "#F77F00", gold: "#FCBF49", dark: "#1B1B1E" },
      },
    },
  },
  plugins: [],
};
