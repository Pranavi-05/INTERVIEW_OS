/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#09111f",
        panel: "#0f1729",
        line: "#20304a",
        brand: "#7dd3fc",
        accent: "#fde68a"
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "serif"],
        body: ["ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 48px -28px rgba(15, 23, 42, 0.7)"
      }
    }
  },
  plugins: []
};
