import defaultTheme from "tailwindcss/defaultTheme";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Brand typeface, self-hosted (see src/styles/app.css)
      fontFamily: {
        sans: ['"Schibsted Grotesk"', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
}

