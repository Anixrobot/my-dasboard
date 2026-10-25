/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        shell: {
          bg: "#0d2e2b",
          dark: "#08201e",
          cardDark: "#0a2321",
        },
        canvas: {
          bg: "#f4f7f5",
        },
        card: {
          white: "#ffffff",
          mint: "#e6f4ed",
          botanical: "#134e48",
        },
        emerald: {
          500: "#22c55e",
          600: "#16a34a",
        },
        mint: {
          accent: "#4ade80",
          card: "#e6f4ed",
        },
        coral: {
          500: "#ea580c",
          600: "#f97316",
        },
        parchment: {
          bg: "#f7efd8",
          edge: "#eadbb6",
        },
        wood: {
          frame: "#5c3317",
          bevel: "#3d200c",
        },
        lock: {
          dl: "#0ea5e9",
          bgl: "#2563eb",
          black: "#1e293b",
          gold: "#f59e0b",
        },
        book: {
          goldTrim: "#ebd178",
          goldBorder: "#9a7b2c",
          darkBrown: "#745612",
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        pixel: ['"Press Start 2P"', 'monospace'],
      },
      boxShadow: {
        'bento': '0 2px 12px -2px rgba(13, 46, 43, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04)',
        'bento-hover': '0 8px 24px -4px rgba(13, 46, 43, 0.12), 0 2px 6px 0 rgba(0, 0, 0, 0.06)',
        'book-3d': '0 14px 28px rgba(0,0,0,0.4), 0 10px 10px rgba(0,0,0,0.3)',
      }
    },
  },
  plugins: [],
}
