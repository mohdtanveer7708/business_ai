/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#060913',
          900: '#0B1120',
          800: '#111A2E',
          700: '#1B2845',
        },
        gold: {
          400: '#FBBF24',
          500: '#D97706',
          600: '#B45309',
        },
      },
      boxShadow: {
        soft: '0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px -6px rgba(15, 23, 42, 0.06)',
        executive: '0 12px 36px -8px rgba(6, 9, 19, 0.28)',
        glow: '0 10px 28px -6px rgba(79, 70, 229, 0.35)',
      },
    },
  },
  plugins: [],
};
