/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        canvas: '#000000',
        surface: 'rgba(255,255,255,0.05)',
        border: 'rgba(255,255,255,0.08)',
      }
    },
  },
  plugins: [],
}
