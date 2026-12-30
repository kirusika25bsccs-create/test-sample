/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        navy: {
          800: '#172b4d',
          900: '#10213b',
          950: '#09172b',
        },
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(16, 33, 59, 0.04), 0 3px 8px -2px rgba(16, 33, 59, 0.06)',
        card: '0 2px 5px 0 rgba(16, 33, 59, 0.04), 0 10px 24px -8px rgba(16, 33, 59, 0.12)',
      },
      animation: {
        'pulse-slow': 'pulse 2.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
