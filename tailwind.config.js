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
        obsidian: {
          bg: "#07090E",
          card: "#0F131C",
          cardElevated: "#141926",
          input: "#0B0E16",
          border: "#262D3E",
          borderSubtle: "#1E2536",
        },
        neon: {
          emerald: "#10B981",
          violet: "#A78BFA",
          sapphire: "#7C3AED",
          cyan: "#06B6D4",
          indigo: "#818CF8",
          gold: "#F59E0B",
        },
        grimoire: {
          oak: "#1A110B",
          leather: "#1B120C",
          parchment: "#F5EBD6",
          parchmentEdge: "#EFE2C6",
          ink: "#1C1917",
          inkMuted: "#57534E",
          code: "#0B0E14",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
        pixel: ['"Press Start 2P"', "monospace"],
      },
      boxShadow: {
        obsidian: "0 8px 32px rgba(0, 0, 0, 0.45)",
        "glow-emerald": "0 0 24px rgba(16, 185, 129, 0.25)",
        "glow-violet": "0 0 24px rgba(124, 58, 237, 0.32)",
        "glow-cyan": "0 0 24px rgba(6, 182, 212, 0.28)",
        "glow-gold": "0 0 28px rgba(245, 158, 11, 0.22)",
        "book-lantern": "0 0 60px rgba(245, 158, 11, 0.16)",
      },
    },
  },
  plugins: [],
};
