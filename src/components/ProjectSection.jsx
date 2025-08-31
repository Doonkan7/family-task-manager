/*
 * Файл: src/components/ProjectSection.jsx
 * Назначение: Современная секция проектов с вертикальными чипсами категорий
 *
 * Функции:
 * - Заголовок "Проекты" с новым шрифтом
 * - Вертикальный список чипсов-категорий
 * - Категории: Срочное, Дом, Покупки, Семья, Спорт, Учёба
 * - Интерактивность - фильтрация задач
 * - Анимации появления элементов
 * - Минималистичный дизайн с React Icons
 */

import { motion } from 'framer-motion'
import { FaExclamationTriangle, FaHome, FaShoppingCart, FaUsers, FaFutbol, FaBook } from 'react-icons/fa'
import Chip, { ProjectChip } from './Chip'

export default function ProjectSection({ selectedProjects = [], onProjectToggle }) {
  const projectCategories = [
    {
      id: 'urgent',
      label: 'Срочное',
      icon: FaExclamationTriangle,
      color: 'text-error-red',
      bgColor: 'bg-red-50',
      borderColor: 'border-error-red'
    },
    {
      id: 'home',
      label: 'Дом',
      icon: FaHome,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-400'
    },
    {
      id: 'shopping',
      label: 'Покупки',
      icon: FaShoppingCart,
      color: 'text-success-green',
      bgColor: 'bg-green-50',
      borderColor: 'border-success-green'
    },
    {
      id: 'family',
      label: 'Семья',
      icon: FaUsers,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-400'
    },
    {
      id: 'sports',
      label: 'Спорт',
      icon: FaFutbol,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-400'
    },
    {
      id: 'study',
      label: 'Учёба',
      icon: FaBook,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-400'
    }
  ]

  const handleProjectClick = (projectId) => {
    if (onProjectToggle) {
      onProjectToggle(projectId)
    }
  }

  return (
    <motion.div
      className="bg-secondary-bg p-4 border-b border-accent-gray"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <motion.h2
        className="text-heading text-lg font-bold mb-4 text-text-black"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      >
        Проекты
      </motion.h2>

      <div className="space-y-3">
        {projectCategories.map((category, index) => {
          const IconComponent = category.icon
          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
            >
              <ProjectChip
                isSelected={selectedProjects.includes(category.id)}
                onClick={() => handleProjectClick(category.id)}
                icon={<IconComponent className={`text-sm ${category.color}`} />}
                className={`${category.bgColor} ${category.borderColor} border hover:shadow-md transition-shadow`}
              >
                <span className={`text-body text-sm font-medium ${category.color}`}>
                  {category.label}
                </span>
              </ProjectChip>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
