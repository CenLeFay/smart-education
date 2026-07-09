/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0D9488',
        secondary: '#2DD4BF',
        cta: '#F97316',
        bg: '#F0FDFA',
        text: '#134E4A',
      },
      fontFamily: {
        sans: ['"Baloo 2"', '"Comic Neue"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
