/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Основные цвета нового дизайна
        'primary-bg': '#FFFFFF',
        'accent-blue': '#2D81FF',
        'urgent-orange': '#FF3B30',
        'progress-green': '#34C759',
        'secondary-text': '#8E8E93',
        // Новые цвета
        'minecraft-green': '#4CAF50',
      },
      fontFamily: {
        // Новые шрифты
        'poppins': ['Poppins', 'sans-serif'],
        'nunito': ['Nunito', 'sans-serif'],
        'pixel': ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px',
        'button': '8px',
      },
    },
  },
  plugins: [],
}