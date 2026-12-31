/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Caveat"', 'cursive'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        cream: '#f8f3ed',
        sand: '#efe7de',
        cardCream: '#fdfaf6',
        ruleWarm: '#e3d8cb',
        espresso: '#161210',
        espressoSoft: '#1c1917',
        terracotta: '#a64624',
        terracottaHover: '#89371a',
        blush: '#f3e0d6',
        taupe: '#5e554e',
      },
    },
  },
  plugins: [],
};
