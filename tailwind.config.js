/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvasWarm: '#EAE4D7',
        paperSurface: '#F5F2EB',
        paperInset: '#EAE5DA',
        inkPrimary: '#181615',
        stoneMuted: '#524D46',
        terracotta: '#9A3412',
        forestYield: '#166534',
        crimsonHazard: '#991B1B',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
