/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1B4332',
        secondary: '#40916C',
        accent: '#F4D03F',
        background: '#F0FFF4',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        arabic: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
}
