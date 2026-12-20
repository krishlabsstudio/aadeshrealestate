export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#153D2B", deep: "#0B2118", gold: "#C6A568", ivory: "#F7F5EF", charcoal: "#252923", paper: "#F3EEDF",
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', "serif"],
        script: ["\"Great Vibes\"", "cursive"],
        sans: ["Inter", "Manrope", '"Noto Sans Tamil"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
