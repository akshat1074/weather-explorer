/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        atmosphere: {
          950: "#080D18",
          900: "#0B1120",
          800: "#121A2B",
          700: "#1B2740",
          600: "#2A3B5C",
          500: "#4A5A72",
        },
        cloud: {
          100: "#EDF1F7",
          300: "#C4CEDD",
        },
        thermal: {
          warm: "#FF7A45",
          warmDim: "#B85632",
          cool: "#3FA9F5",
          coolDim: "#2A76A8",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "thermal-ribbon":
          "linear-gradient(115deg, #3FA9F5 0%, #4A5A72 30%, #121A2B 50%, #B85632 70%, #FF7A45 100%)",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(-4%, 2%, 0) scale(1.08)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        drift: "drift 18s ease-in-out infinite",
        "drift-slow": "drift 26s ease-in-out infinite reverse",
        rise: "rise 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
