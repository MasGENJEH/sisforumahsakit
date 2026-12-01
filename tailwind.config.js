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
        
        // Colorful Theme
        colorful: {
          primary: {
            50: '#FAF5FF',
            100: '#F3E8FF',
            200: '#E9D5F2',
            300: '#C084FC',
            400: '#A855F7',
            500: '#640D5F',
            600: '#5D1049',
            700: '#4C0D3A',
            800: '#2D0A26',
            900: '#1A0A1F',
          },
          accent: {
            50: '#FFF1F5',
            100: '#FFE4EC',
            200: '#FECDD9',
            300: '#FCA5B9',
            400: '#F472B6',
            500: '#D91656',
            600: '#BE1248',
            700: '#9F103C',
            800: '#831137',
            900: '#500A22',
          },
          secondary: {
            50: '#FAF5FF',
            100: '#F3E8FF',
            200: '#E9D5FF',
            300: '#D8B4FE',
            400: '#C084FC',
            500: '#A855F7',
            600: '#9333EA',
            700: '#7E22CE',
            800: '#6B21A8',
            900: '#581C87',
          },
          tertiary: {
            50: '#FFFEF0',
            100: '#FEFCE8',
            200: '#FEF9C3',
            300: '#FEF08A',
            400: '#FDE68A',
            500: '#FCD34D',
            600: '#FACC15',
            700: '#EAB308',
            800: '#CA8A04',
            900: '#A16207',
          },
        },
      },
    },
  },
  plugins: [],
};
