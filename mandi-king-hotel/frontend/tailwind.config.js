/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#0A0806',
        espresso: '#17100B',
        umber: '#261A11',
        cream: {
          50: '#FFFDF7',
          100: '#FAF3E0',
          200: '#F3E5C2',
        },
        gold: {
          300: '#F6E09E',
          400: '#E8C568',
          500: '#D4AF37',
          600: '#B58E24',
        },
      },
      boxShadow: {
        gold: '0 10px 30px -6px rgba(212, 175, 55, 0.28)',
      },
    },
  },
  plugins: [],
};
