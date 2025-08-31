/*
 * Файл: src/components/Chip.jsx
 * Назначение: Современный переиспользуемый компонент чипса с минималистичным дизайном
 *
 * Функции:
 * - Овальная форма с современными границами
 * - Поддержка различных состояний: активный, неактивный, выбранный
 * - Возможность отображения иконок (React Icons)
 * - Адаптивная ширина
 * - Анимации при взаимодействии
 * - Минималистичный дизайн с новыми шрифтами
 */

import { motion } from 'framer-motion'

export default function Chip({
  children,
  isActive = false,
  isSelected = false,
  onClick,
  icon = null,
  className = '',
  ...props
}) {
  const baseClasses = "inline-flex items-center px-4 py-2 rounded-card border border-accent-gray text-body font-medium transition-all duration-200 shadow-sm hover:shadow-md"

  const stateClasses = isActive || isSelected
    ? "bg-success-green text-white border-success-green"
    : "bg-secondary-bg text-text-black hover:bg-accent-gray hover:border-accent-gray-dark"

  const combinedClasses = `${baseClasses} ${stateClasses} ${className}`

  return (
    <motion.button
      className={combinedClasses}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      {...props}
    >
      {icon && (
        <motion.span
          className="mr-2 text-sm"
          animate={isActive || isSelected ? {
            rotate: [0, 5, -5, 0],
            scale: [1, 1.05, 1]
          } : {}}
          transition={{ duration: 0.3 }}
        >
          {icon}
        </motion.span>
      )}
      <span className="whitespace-nowrap">{children}</span>
    </motion.button>
  )
}

// Специализированные варианты чипсов для разных типов контента
export function NavigationChip({ children, ...props }) {
  return (
    <Chip
      className="mx-2"
      {...props}
    >
      {children}
    </Chip>
  )
}

export function ProjectChip({ children, ...props }) {
  return (
    <Chip
      className="w-full justify-center mb-3 py-3"
      {...props}
    >
      {children}
    </Chip>
  )
}

export function FilterChip({ children, ...props }) {
  return (
    <Chip
      className="mx-2 mb-3"
      {...props}
    >
      {children}
    </Chip>
  )
}
