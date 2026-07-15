/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.jsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./layouts/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#dbebff',
          300: '#bdcfff',
          400: '#94adff',
          500: '#6380ff',
          600: '#3d52ff',
          700: '#2b39e6',
          800: '#232cb9',
          900: '#222892',
        },
        dark: {
          card: '#1e293b',
          bg: '#0f172a',
          text: '#f8fafc',
          border: '#334155'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
