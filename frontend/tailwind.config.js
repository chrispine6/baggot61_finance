/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#0a0a0a',
        border: 'rgba(255,255,255,0.07)',
      },
    },
  },
  plugins: [],
}
