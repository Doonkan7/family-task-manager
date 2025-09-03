// Провайдер темы и хук для переключения темы (light/dark)
// Все комментарии на русском согласно требованиям проекта

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
})

function getSystemPrefersDark() {
  if (typeof window === 'undefined') return false
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyHtmlClass(theme) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (theme === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}

export function ThemeProvider({ children, storageKey = 'theme' }) {
  // Инициализация из localStorage или системной настройки
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved === 'light' || saved === 'dark') return saved
    } catch (_) {}
    return getSystemPrefersDark() ? 'dark' : 'light'
  })

  useEffect(() => {
    // Применяем класс на <html> и сохраняем выбор
    applyHtmlClass(theme)
    try { localStorage.setItem(storageKey, theme) } catch (_) {}
  }, [theme, storageKey])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme должен использоваться внутри <ThemeProvider>')
  return ctx
}

export default ThemeProvider
