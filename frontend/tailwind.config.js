/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#14532D',
          DEFAULT: '#22C55E',
          hover: '#16A34A',
          deep: '#15803D',
          light: '#DCFCE7',
          mist: '#F0FDF4',
        },
        eco: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          orange: '#F59E0B',
          'orange-light': '#FEF3C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
        btn: '10px',
        input: '8px',
      },
      boxShadow: {
        card: '0 2px 12px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 8px 24px rgba(15, 23, 42, 0.08)',
        pop: '0 12px 32px rgba(15, 23, 42, 0.12)',
      },
      width: {
        sidebar: '250px',
      },
      height: {
        navbar: '68px',
      },
    },
  },
  plugins: [],
}
