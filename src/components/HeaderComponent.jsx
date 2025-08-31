/*
 * Файл: src/components/HeaderComponent.jsx
 * Назначение: Современный заголовок приложения Family Task
 *
 * Функции:
 * - Отображение основного заголовка "Family Task"
 * - Подзаголовок "семейные задачи"
 * - Минималистичный дизайн с новыми шрифтами
 * - Анимированные элементы
 */

import { motion } from 'framer-motion'

export default function HeaderComponent() {
  return (
    <motion.div
      className="bg-secondary-bg shadow-sm border-b border-accent-gray p-6"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center">
        <motion.h1
          className="text-heading text-3xl font-bold mb-2 text-text-black"
          animate={{
            scale: [1, 1.02, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'reverse'
          }}
        >
          Family Task
        </motion.h1>

        <motion.p
          className="text-body text-accent-gray-dark tracking-wide"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          СЕМЕЙНЫЕ ЗАДАЧИ
        </motion.p>
      </div>
    </motion.div>
  )
}
