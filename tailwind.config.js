/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0a0e1a',
          surface: '#0e1425',
          surfaceLight: '#141c32',
        },
        accent: {
          DEFAULT: '#5b9bd5',
          dim: 'rgba(91,155,213,0.5)',
          glow: 'rgba(91,155,213,0.15)',
        },
        nuitee: '#5b9bd5',
        halte: '#e8a838',
        visite: '#7ecfa0',
      },
      fontFamily: {
        sans: ['Jost', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
