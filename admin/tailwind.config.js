/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "../shared/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "chart-label": "var(--chart-label)",
        "chart-tooltip-background": "var(--chart-tooltip-background)",
        "chart-tooltip-foreground": "var(--chart-tooltip-foreground)",
        "chart-tooltip-muted": "var(--chart-tooltip-muted)",
        grayscale: {
          1: "#fcfcfc",
          2: "#f9f9f9",
          3: "#f0f0f0",
          4: "#e8e8e8",
          5: "#e0e0e0",
          6: "#d9d9d9",
          7: "#cecece",
          8: "#bbbbbb",
          9: "#8d8d8d",
          10: "#838383",
          11: "#646464",
          12: "#202020",
        },
        red: {
          1: "#fdfcfc",
          2: "#fff7f7",
          3: "#feebec",
          4: "#ffdce0",
          5: "#ffcdd3",
          6: "#fbbcc5",
          7: "#f3a4b0",
          8: "#e57888",
          9: "#e5484d",
          10: "#d93d42",
          11: "#c62a2f",
          12: "#3b1219",
        },
        green: {
          9: "#30a46c",
          10: "#2b9a66",
          11: "#18794e",
        },
      },
    },
  },
  plugins: [],
};
