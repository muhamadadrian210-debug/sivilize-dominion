/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080C14',
        charcoal: '#121826',
        deepnavy: '#1A2338',
        gold: '#D4AF37',
        champagne: '#F3E5AB',
        sapphire: '#2563EB',
        ivory: '#F8FAFC',
        slateMuted: '#94A3B8',
        emeraldYield: '#10B981',
        crimsonHazard: '#EF4444',
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
