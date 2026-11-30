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
        primary: "#0F766E",    // teal-700 - Medis sesuai PRD
        secondary: "#F8FAFC",  // slate-50 - Background
        accent: "#EF4444",     // red-500 - Status kritis/batalkan
        light: "#CEE6F3",
      },
    },
  },
  plugins: [],
};
