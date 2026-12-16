/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#090e1b',
        starlight: '#d8dced',
        champagne: '#d9bc91',
      },
    },
  },
  plugins: [],
}
