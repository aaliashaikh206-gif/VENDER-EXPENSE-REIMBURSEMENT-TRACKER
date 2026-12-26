/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#fdf2f4',
          100: '#fce7eb',
          800: '#6b1426',
          900: '#4a0e1c',
          950: '#350914',
        },
        royal: {
          50: '#fdf2f4',
          100: '#fce7eb',
          500: '#9f1239',
          600: '#881337',
          700: '#6b0f2b',
        },
        surface: '#FAF7F2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(53, 9, 20, 0.05), 0 1px 2px -1px rgba(53, 9, 20, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(53, 9, 20, 0.09), 0 4px 10px -4px rgba(53, 9, 20, 0.04)',
        modal: '0 25px 50px -12px rgba(24, 6, 12, 0.28)',
      },
    },
  },
  plugins: [],
};
