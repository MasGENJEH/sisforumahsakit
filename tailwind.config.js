/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./resources/**/*.blade.php",
    "./resources/**/*.js",
    "./resources/**/*.jsx",
    "./resources/**/*.ts",
    "./resources/**/*.tsx",
    "./resources/**/*.vue",
    "./resources/**/*.php",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#6C3428",
        secondary: "#BA704F",
        accent: "#DFA878",
        light: "#CEE6F3",
      },
    },
  },
  plugins: [],
};
