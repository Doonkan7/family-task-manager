/* Файл: src/components/AppHeader.jsx */
/* Назначение: Шапка приложения с названием и индикатором прогресса */
/* jshint esversion: 9 */
/* jshint ignore: start */

import { motion } from 'framer-motion'
import { FaBell, FaUser } from 'react-icons/fa'
import ThemeToggle from '../shared/theme/ThemeToggle'

function AppHeader({ completedTasks, totalTasks }) {
  const completionPercentage = Math.round((completedTasks / totalTasks) * 100)

  return (
    <div
      className="px-6 py-4 flex items-center justify-between"
      style={{ background: 'var(--card-bg)', borderBottom: '1px solid var(--border)' }}
    >
      {/* Левая часть - название приложения */}
      <div className="flex items-center space-x-4">
        <motion.h1
          className="text-2xl font-pixel"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          Family Task
        </motion.h1>
      </div>

      {/* Центральная часть - пустая для баланса */}
      <div className="flex-1"></div>

      {/* Правая часть - индикатор прогресса и действия */}
      <div className="flex items-center space-x-4">
        {/* Индикатор прогресса */}
        <motion.div
          className="flex items-center space-x-3 px-4 py-2 rounded-full"
          style={{ background: 'var(--muted)' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="relative">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'var(--success)' }}
            >
              <span className="text-white text-sm font-bold">{completedTasks}</span>
            </div>
            {/* Прогресс круг */}
            <svg className="absolute top-0 left-0 w-8 h-8 transform -rotate-90" viewBox="0 0 32 32">
              <circle
                cx="16"
                cy="16"
                r="14"
                stroke="var(--border)"
                strokeWidth="2"
                fill="none"
              />
              <motion.circle
                cx="16"
                cy="16"
                r="14"
                stroke="var(--success)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: completionPercentage / 100 }}
                transition={{ duration: 1, delay: 0.5 }}
                style={{
                  strokeDasharray: `${2 * Math.PI * 14}`,
                  strokeDashoffset: `${2 * Math.PI * 14 * (1 - completionPercentage / 100)}`
                }}
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium">
              {completedTasks} из {totalTasks} задач
            </p>
            <p className="text-xs" style={{ color: 'var(--subtle-text)' }}>
              {completionPercentage}% выполнено
            </p>
          </div>
        </motion.div>

        {/* Кнопки действий */}
        <motion.button className="p-2 rounded-full transition-colors" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} style={{ color: 'var(--subtle-text)' }}>
          <FaBell size={18} />
        </motion.button>

        {/* Переключатель темы */}
        <ThemeToggle />

        <motion.button className="p-2 rounded-full transition-colors" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} style={{ color: 'var(--subtle-text)' }}>
          <FaUser size={18} />
        </motion.button>
      </div>
    </div>
  )
}

export default AppHeader
