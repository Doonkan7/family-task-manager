/* Файл: src/components/Calendar.stories.jsx */
/* Назначение: Stories для компонента Calendar */
/* Демонстрирует календарь с задачами и различными видами */

import { useState } from 'react'
import { motion } from 'framer-motion'
import Calendar from 'react-calendar'
import { format } from 'date-fns'
import { FaPlus, FaClock, FaCheck, FaExclamationTriangle } from 'react-icons/fa'
import 'react-calendar/dist/Calendar.css'

// Компонент для отображения календаря с задачами
const FamilyCalendar = ({ selectedDate, tasks, onDateChange }) => {
  const [showTaskForm, setShowTaskForm] = useState(false)

  // Получение задач для конкретной даты
  const getTasksForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return tasks.filter(task => task.due_date === dateStr)
  }

  // Кастомный рендер тайла календаря
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayTasks = getTasksForDate(date)
      if (dayTasks.length > 0) {
        return (
          <div className="absolute bottom-1 right-1">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs text-white ${
              dayTasks.some(task => task.status === 'completed') ? 'bg-green-500' :
              dayTasks.some(task => task.priority === 'high') ? 'bg-red-500' :
              'bg-blue-500'
            }`}>
              {dayTasks.length}
            </div>
          </div>
        )
      }
    }
    return null
  }

  const currentTasks = getTasksForDate(selectedDate)

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-pixel text-minecraft-green">📅 Семейный календарь</h2>
        <button
          onClick={() => setShowTaskForm(true)}
          className="bg-minecraft-green text-white px-4 py-2 rounded-md hover:bg-green-600 flex items-center space-x-2"
        >
          <FaPlus />
          <span>Создать задачу</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Календарь */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Выберите дату</h3>
          <Calendar
            onChange={onDateChange}
            value={selectedDate}
            tileContent={tileContent}
            className="w-full border-none"
          />
        </div>

        {/* Задачи на выбранную дату */}
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Задачи на {format(selectedDate, 'dd.MM.yyyy')}
          </h3>

          {currentTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-4">📝</div>
              <p>На эту дату задач нет</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentTasks.map(task => (
                <motion.div
                  key={task.id}
                  className="p-4 bg-gray-50 rounded-lg"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{task.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        {task.priority === 'high' && <FaExclamationTriangle className="text-red-500" />}
                        {task.status === 'completed' && <FaCheck className="text-green-500" />}
                        {task.status === 'pending' && <FaClock className="text-yellow-500" />}
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.status === 'completed' ? 'bg-green-100 text-green-800' :
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {task.status === 'completed' ? '✅ Завершена' :
                           task.status === 'in_progress' ? '🔄 В работе' :
                           '⏳ Ожидает'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Форма создания задачи */}
      {showTaskForm && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <h3 className="text-lg font-semibold mb-4">Создать задачу</h3>
            <form>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Название задачи *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                    placeholder="Убрать комнату"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Дата выполнения *
                  </label>
                  <input
                    type="date"
                    defaultValue={format(selectedDate, 'yyyy-MM-dd')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Приоритет
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green">
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowTaskForm(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-minecraft-green text-white rounded-md hover:bg-green-600"
                >
                  Создать
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

// Mock данные для демонстрации
const mockTasks = [
  {
    id: 'task-1',
    title: 'Убрать комнату',
    description: 'Навести порядок в своей комнате',
    due_date: '2024-09-15',
    priority: 'medium',
    status: 'pending'
  },
  {
    id: 'task-2',
    title: 'Сделать домашнее задание',
    description: 'Выполнить задания по математике',
    due_date: '2024-09-16',
    priority: 'high',
    status: 'completed'
  },
  {
    id: 'task-3',
    title: 'Помочь с ужином',
    description: 'Помочь маме приготовить салат',
    due_date: '2024-09-17',
    priority: 'low',
    status: 'in_progress'
  }
]

// Wrapper компонент для демонстрации календаря
const CalendarWrapper = ({ initialDate, tasks }) => {
  const [selectedDate, setSelectedDate] = useState(initialDate || new Date())

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <FamilyCalendar
        selectedDate={selectedDate}
        tasks={tasks}
        onDateChange={setSelectedDate}
      />
    </div>
  )
}

export default {
  title: 'Components/Calendar',
  component: FamilyCalendar,
  parameters: {
    docs: {
      description: {
        component: 'Календарь для планирования семейных задач с визуализацией дедлайнов.'
      }
    }
  },
  argTypes: {
    selectedDate: {
      control: 'date',
      description: 'Выбранная дата в календаре'
    },
    tasks: {
      control: 'object',
      description: 'Массив задач с датами выполнения'
    }
  }
}

// Базовый календарь с задачами
export const Default = {
  args: {
    initialDate: new Date(),
    tasks: mockTasks
  },
  render: (args) => <CalendarWrapper {...args} />
}

// Календарь с большим количеством задач
export const ManyTasks = {
  args: {
    initialDate: new Date(),
    tasks: [
      ...mockTasks,
      {
        id: 'task-4',
        title: 'Поиграть на улице',
        description: 'Выйти погулять во двор',
        due_date: '2024-09-15',
        priority: 'low',
        status: 'pending'
      },
      {
        id: 'task-5',
        title: 'Почитать книгу',
        description: 'Прочитать главу из книги',
        due_date: '2024-09-16',
        priority: 'medium',
        status: 'pending'
      },
      {
        id: 'task-6',
        title: 'Уроки музыки',
        description: 'Практиковать игру на пианино',
        due_date: '2024-09-17',
        priority: 'high',
        status: 'in_progress'
      }
    ]
  },
  render: (args) => <CalendarWrapper {...args} />
}

// Календарь без задач
export const EmptyCalendar = {
  args: {
    initialDate: new Date(),
    tasks: []
  },
  render: (args) => <CalendarWrapper {...args} />
}

// Календарь с задачами на разные даты
export const SpreadTasks = {
  args: {
    initialDate: new Date(),
    tasks: [
      {
        id: 'task-1',
        title: 'Утренние процедуры',
        description: 'Почистить зубы, умыться',
        due_date: format(new Date(), 'yyyy-MM-dd'),
        priority: 'high',
        status: 'completed'
      },
      {
        id: 'task-2',
        title: 'Подготовка к школе',
        description: 'Собрать портфель, проверить домашнее задание',
        due_date: format(new Date(Date.now() + 86400000), 'yyyy-MM-dd'), // завтра
        priority: 'high',
        status: 'pending'
      },
      {
        id: 'task-3',
        title: 'Помощь по дому',
        description: 'Помочь родителям с домашними делами',
        due_date: format(new Date(Date.now() + 172800000), 'yyyy-MM-dd'), // послезавтра
        priority: 'medium',
        status: 'pending'
      }
    ]
  },
  render: (args) => <CalendarWrapper {...args} />
}
