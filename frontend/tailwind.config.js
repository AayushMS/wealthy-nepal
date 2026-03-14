/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        nepal: {
          red: '#DC143C',
          blue: '#003893',
        },
      },
    },
  },
  plugins: [],
}
