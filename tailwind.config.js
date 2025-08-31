/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Основные цвета нового дизайна
        'primary-bg': '#E8EFFF',
        'secondary-bg': '#FFFFFF',
        'accent-gray': '#BDBDBD',
        'accent-gray-dark': '#808080',
        'success-green': '#00C853',
        'error-red': '#FF5252',
        'text-black': '#000000',
      },
      fontFamily: {
        // Новые шрифты
        'poppins': ['Poppins', 'sans-serif'],
        'nunito': ['Nunito', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px',
        'button': '8px',
      },
    },
  },
  plugins: [],
}