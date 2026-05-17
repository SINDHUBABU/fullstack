/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // support for light/dark toggling
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0B0B0C',
          darker: '#050506',
          card: '#121214',
          border: '#1F1F23',
          gold: '#C5A880',
          goldLight: '#E5C9A3',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
