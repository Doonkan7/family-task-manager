/*
 * Файл: src/components/TaskList.jsx
 * Назначение: Современный список задач с карточками и кнопкой добавления задач
 *
 * Функции:
 * - Заголовок "Задачи" с новым шрифтом
 * - Карточка задачи "Создать задачу для ребенка" с пометкой "Срочное"
 * - Кнопка "+ Добавить задачу" в современном стиле
 * - Система фильтрации задач по чипсам
 * - Отображение статуса выполнения
 * - Минималистичный дизайн с новыми шрифтами
 */

import { motion } from 'framer-motion'
import { FaPlus, FaCheck, FaExclamationTriangle, FaCoins } from 'react-icons/fa'

export default function TaskList({
  tasks = [],
  onAddTask,
  onTaskComplete,
  filterType = 'all',
  selectedProjects = []
}) {
  const filteredTasks = tasks.filter(task => {
    // Фильтр по типу (достижения, благодарности, все задачи, сегодня)
    if (filterType === 'achievements' && !task.isAchievement) return false
    if (filterType === 'thanks' && !task.isThank) return false
    if (filterType === 'today' && !task.isToday) return false

    // Фильтр по проектам
    if (selectedProjects.length > 0 && !selectedProjects.includes(task.project)) return false

    return true
  })

  return (
    <motion.div
      className="flex-1 bg-secondary-bg p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.5 }}
    >
      <div className="flex justify-between items-center mb-6">
        <motion.h2
          className="text-heading text-xl font-bold text-text-black"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.9, duration: 0.3 }}
        >
          Задачи
        </motion.h2>

        <motion.button
          onClick={onAddTask}
          className="btn btn-success flex items-center space-x-2"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0, duration: 0.3 }}
        >
          <FaPlus className="text-sm" />
          <span className="text-sm">Добавить задачу</span>
        </motion.button>
      </div>

      <div className="space-y-4">
        {/* Пример карточки задачи */}
        <motion.div
          className="card p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.3 }}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-3">
                <div className="status-indicator status-error mr-3">
                  <FaExclamationTriangle className="text-sm" />
                </div>
                <span className="text-body text-sm font-semibold text-error-red">
                  Срочное
                </span>
              </div>
              <h3 className="text-heading text-lg font-semibold text-text-black mb-2">
                Создать задачу для ребенка
              </h3>
              <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
                Создать новую задачу для выполнения ребенком
              </p>
            </div>
            <motion.button
              onClick={() => onTaskComplete && onTaskComplete('sample-task')}
              className="btn btn-success ml-4 flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaCheck className="text-sm" />
            </motion.button>
          </div>
        </motion.div>

        {/* Динамические задачи */}
        {filteredTasks.map((task, index) => (
          <motion.div
            key={task.id}
            className="card p-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 + index * 0.1, duration: 0.3 }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {task.priority === 'urgent' && (
                  <div className="flex items-center mb-3">
                    <div className="status-indicator status-error mr-3">
                      <FaExclamationTriangle className="text-sm" />
                    </div>
                    <span className="text-body text-sm font-semibold text-error-red">
                      Срочное
                    </span>
                  </div>
                )}
                <h3 className="text-heading text-lg font-semibold text-text-black mb-2">
                  {task.title}
                </h3>
                <p className="text-body text-sm text-accent-gray-dark leading-relaxed mb-3">
                  {task.description}
                </p>
                {task.reward && (
                  <div className="flex items-center space-x-2">
                    <FaCoins className="text-yellow-600" />
                    <span className="text-body text-sm font-medium text-yellow-800">
                      Награда: {task.reward} ⓒ
                    </span>
                  </div>
                )}
              </div>
              <motion.button
                onClick={() => onTaskComplete && onTaskComplete(task.id)}
                className="btn btn-success ml-4 flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaCheck className="text-sm" />
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
