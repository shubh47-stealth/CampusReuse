import defaultTheme from "tailwindcss/defaultTheme";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Brand palette (reference: cream paper, forest green, coral and mustard accents).
      // The existing class names keep working: emerald = forest green, gray = warm sand
      // neutrals (gray-50 is the cream page), red = coral, amber = mustard.
      colors: {
        emerald: {
          50: "#edf3ee", 100: "#d5e5d9", 200: "#aecdb7", 300: "#7faf8e", 400: "#4e8d64",
          500: "#2f7148", 600: "#20603a", 700: "#17512f", 800: "#103f24", 900: "#0b2e1a", 950: "#061b0f",
        },
        gray: {
          50: "#f5f0e6", 100: "#ece5d8", 200: "#e0d7c6", 300: "#cabfac", 400: "#9c9383",
          500: "#6f685c", 600: "#575146", 700: "#423d35", 800: "#2c2923", 900: "#1a1814", 950: "#0f0e0c",
        },
        red: {
          50: "#fdf0ec", 100: "#fadcd3", 200: "#f5bba9", 300: "#ef9478", 400: "#ec7a5a",
          500: "#e8603f", 600: "#d04a2b", 700: "#ad3b22", 800: "#8c311e", 900: "#72291b", 950: "#3e130b",
        },
        amber: {
          50: "#fdf6e3", 100: "#faeabd", 200: "#f5d886", 300: "#efc550", 400: "#ebb431",
          500: "#d99a1c", 600: "#b97b14", 700: "#935f14", 800: "#794d16", 900: "#653f16", 950: "#3a2108",
        },
      },
      // Brand typeface, self-hosted (see src/styles/app.css)
      fontFamily: {
        sans: ['"Schibsted Grotesk"', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
}

