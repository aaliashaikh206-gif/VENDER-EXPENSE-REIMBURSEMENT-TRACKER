/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#fffbeb',
          100: '#fef3c7',
          800: '#475569',
          900: '#334155',
          950: '#1e293b',
        },
        royal: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f5b700',
          600: '#d98200',
          700: '#b45309',
        },
        surface: '#FAF7F2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(120, 53, 15, 0.06), 0 1px 2px -1px rgba(120, 53, 15, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(120, 53, 15, 0.10), 0 4px 10px -4px rgba(120, 53, 15, 0.05)',
        modal: '0 25px 50px -12px rgba(69, 26, 3, 0.28)',
      },
    },
  },
  plugins: [],
};
