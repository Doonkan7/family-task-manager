/*
 * Файл: src/components/ChipContainer.jsx
 * Назначение: Контейнер для навигационных чипсов с горизонтальной прокруткой
 *
 * Функции:
 * - Горизонтальная панель с интерактивными чипсами
 * - Категории: Достижения, Благодарности, Все задачи, Сегодня
 * - Визуальное выделение активного чипса
 * - Анимация при переключении между чипсами
 * - Система фильтрации контента
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaTrophy, FaHands, FaList, FaCalendarDay } from 'react-icons/fa'
import Chip, { NavigationChip } from './Chip'

export default function ChipContainer({ onFilterChange, activeFilter }) {
  const navigationItems = [
    { id: 'achievements', label: 'ДОСТИЖЕНИЯ', icon: <FaTrophy className="text-sm" /> },
    { id: 'thanks', label: 'БЛАГОДАРНОСТИ', icon: <FaHands className="text-sm" /> },
    { id: 'all-tasks', label: 'ВСЕ ЗАДАЧИ', icon: <FaList className="text-sm" /> },
    { id: 'today', label: 'СЕГОДНЯ', icon: <FaCalendarDay className="text-sm" /> }
  ]

  const handleChipClick = (chipId) => {
    if (onFilterChange) {
      onFilterChange(chipId)
    }
  }

  return (
    <motion.div
      className="bg-secondary-bg border-b border-accent-gray px-4 py-4 overflow-x-auto"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <div className="flex space-x-3 min-w-max">
        {navigationItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.1, duration: 0.3 }}
          >
            <NavigationChip
              isActive={activeFilter === item.id}
              onClick={() => handleChipClick(item.id)}
              icon={item.icon}
            >
              {item.label}
            </NavigationChip>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
