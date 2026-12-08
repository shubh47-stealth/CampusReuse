import defaultTheme from "tailwindcss/defaultTheme";

// Each colour step reads a CSS variable, so one set of class names serves both themes.
// The values (the original light palette and the dark set) live in src/styles/theme.css.
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const scale = (name) =>
  Object.fromEntries(STEPS.map((step) => [step, `rgb(var(--c-${name}-${step}) / <alpha-value>)`]));

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Brand palette (reference: cream paper, forest green, coral and mustard accents).
      // The existing class names keep working: emerald = forest green, gray = warm sand
      // neutrals (gray-50 is the cream page), red = coral, amber = mustard.
      colors: {
        white: "rgb(var(--c-white) / <alpha-value>)",
        emerald: scale("emerald"),
        gray: scale("gray"),
        red: scale("red"),
        amber: scale("amber"),
      },
      // Brand typeface, self-hosted (see src/styles/app.css)
      fontFamily: {
        sans: ['"Schibsted Grotesk"', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
}

