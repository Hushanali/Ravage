/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './pages/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ravage: {
          red: '#dc2626',
          'red-dark': '#991b1b',
          'red-light': '#ef4444',
          black: '#09090b',
          surface: '#18181b',
          'surface-2': '#27272a',
          border: '#3f3f46',
        },
      },
      fontFamily: {
        display: ['var(--font-bebas)', 'sans-serif'],
        condensed: ['var(--font-barlow)', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-in-right': 'slideInRight 0.3s ease-out forwards',
        'pulse-red': 'pulseRed 2s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(220,38,38,0)' },
          '50%': { boxShadow: '0 0 20px 4px rgba(220,38,38,0.4)' },
        },
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgba(220,38,38,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.05) 1px, transparent 1px)',
        'hero-gradient':
          'linear-gradient(135deg, #09090b 0%, #18181b 50%, #09090b 100%)',
      },
      backgroundSize: {
        grid: '40px 40px',
      },
    },
  },
  plugins: [],
}
