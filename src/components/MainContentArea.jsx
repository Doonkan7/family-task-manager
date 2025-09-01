/* Файл: src/components/MainContentArea.jsx */
/* Назначение: Основная область контента с задачами и активностью */
/* jshint esversion: 9 */
/* jshint ignore: start */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaClock, FaExclamationTriangle, FaCheck, FaUser, FaCalendarAlt } from 'react-icons/fa'

function MainContentArea() {
  // Mock данные задач
  const [tasks] = useState([
    {
      id: 1,
      title: 'Убрать комнату',
      description: 'Навести порядок в своей комнате',
      category: 'Мои',
      isUrgent: true,
      status: 'pending',
      dueDate: '2024-09-15',
      assignedTo: 'Ребенок'
    },
    {
      id: 2,
      title: 'Сделать домашнее задание',
      description: 'Выполнить упражнения по математике',
      category: 'Мои',
      isUrgent: false,
      status: 'in_progress',
      dueDate: '2024-09-15',
      assignedTo: 'Ребенок'
    },
    {
      id: 3,
      title: 'Помочь с ужином',
      description: 'Нарезать овощи для салата',
      category: 'Мама',
      isUrgent: false,
      status: 'completed',
      dueDate: '2024-09-15',
      assignedTo: 'Ребенок'
    },
    {
      id: 4,
      title: 'Поиграть на улице',
      description: 'Погулять во дворе 30 минут',
      category: 'Мои',
      isUrgent: false,
      status: 'pending',
      dueDate: '2024-09-16',
      assignedTo: 'Ребенок'
    }
  ])

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short'
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600'
      case 'in_progress':
        return 'text-blue-600'
      case 'pending':
        return 'text-gray-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FaCheck className="text-green-500" />
      case 'in_progress':
        return <FaClock className="text-blue-500" />
      case 'pending':
        return <FaClock className="text-gray-500" />
      default:
        return <FaClock className="text-gray-500" />
    }
  }

  return (
    <div className="flex-1 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto p-6">
        {/* Заголовок "Сегодня" */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-pixel text-gray-900 mb-2">Сегодня</h2>
          <p className="text-gray-600">Задачи на сегодня и текущая активность</p>
        </motion.div>

        {/* Сетка задач */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tasks.map((task, index) => (
            <motion.div
              key={task.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              {/* Заголовок и статус */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {task.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {task.description}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2 ml-4">
                  {task.isUrgent && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      <FaExclamationTriangle className="mr-1" size={10} />
                      Срочное
                    </span>
                  )}
                  <div className={`flex items-center space-x-1 ${getStatusColor(task.status)}`}>
                    {getStatusIcon(task.status)}
                    <span className="text-xs font-medium capitalize">
                      {task.status === 'completed' && 'Выполнено'}
                      {task.status === 'in_progress' && 'В работе'}
                      {task.status === 'pending' && 'Ожидает'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Категория и исполнитель */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FaUser className="text-gray-400" size={14} />
                  <span className="text-sm text-gray-600">{task.category}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt className="text-gray-400" size={14} />
                  <span className="text-sm text-gray-600">{formatDate(task.dueDate)}</span>
                </div>
              </div>

              {/* Нижняя граница с цветом статуса */}
              <div className={`mt-4 h-1 rounded-full ${
                task.status === 'completed' ? 'bg-green-500' :
                task.status === 'in_progress' ? 'bg-blue-500' :
                'bg-gray-300'
              }`} />
            </motion.div>
          ))}
        </div>

        {/* Пустое состояние */}
        {tasks.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Нет задач на сегодня
            </h3>
            <p className="text-gray-600">
              Отличная работа! Все задачи выполнены или перенесены на другие дни.
            </p>
          </motion.div>
        )}

        {/* Статистика дня */}
        <motion.div
          className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Статистика дня</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl mb-2">✅</div>
              <div className="text-xl font-bold text-green-600">
                {tasks.filter(t => t.status === 'completed').length}
              </div>
              <div className="text-sm text-gray-600">Выполнено</div>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">🔄</div>
              <div className="text-xl font-bold text-blue-600">
                {tasks.filter(t => t.status === 'in_progress').length}
              </div>
              <div className="text-sm text-gray-600">В работе</div>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">⏰</div>
              <div className="text-xl font-bold text-orange-600">
                {tasks.filter(t => t.isUrgent).length}
              </div>
              <div className="text-sm text-gray-600">Срочных</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default MainContentArea
