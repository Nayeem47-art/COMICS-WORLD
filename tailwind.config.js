/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0c0720',
        panel: '#170f33',
        edge: '#2d1f5e',
        neon: { pink: '#ff2e97', cyan: '#22e5ff', violet: '#9b5cff' },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif'],
      },
      boxShadow: {
        pink: '0 0 18px rgba(255,46,151,0.55)',
        cyan: '0 0 18px rgba(34,229,255,0.45)',
        violet: '0 0 24px rgba(155,92,255,0.35)',
      },
    },
  },
  plugins: [],
}
