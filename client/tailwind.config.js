/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#e0eaff',
          500: '#3b6ef5',
          600: '#2c5de5',
          700: '#1e4bcc',
        },
      },
    },
  },
  plugins: [],
};
