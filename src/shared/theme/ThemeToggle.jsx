// Переключатель темы (light/dark)
// Все комментарии на русском согласно требованиям проекта

import { memo } from 'react'
import { useTheme } from './ThemeProvider'

function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      aria-label="Переключить тему"
      title={theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
      onClick={toggleTheme}
      className={`btn ${className}`}
      style={{
        // Минимальный инлайн-стиль на случай, если Tailwind не прогрузился мгновенно
        border: '1px solid var(--border)',
        background: 'var(--card-bg)',
        color: 'var(--fg)'
      }}
    >
      {theme === 'dark' ? '🌙 Тёмная' : '☀️ Светлая'}
    </button>
  )
}

export default memo(ThemeToggle)
