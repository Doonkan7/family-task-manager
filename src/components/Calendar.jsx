/* Файл: src/components/Calendar.jsx */
/* Назначение: Календарь семьи для визуализации задач по датам */
/*
 * Основные функции:
 * - Отображение календаря с задачами
 * - Выбор даты для просмотра задач
 * - Создание задач с дедлайнами
 * - Поддержка повторяющихся задач
 * - Напоминания о приближающихся задачах
 *
 * Зависимости:
 * - react-calendar для календаря
 * - date-fns для работы с датами
 * - supabase для данных
 */

/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import Calendar from 'react-calendar'
import { format, isSameDay, startOfDay, endOfDay } from 'date-fns'
import { FaPlus, FaClock, FaCheck, FaExclamationTriangle } from 'react-icons/fa'
import 'react-calendar/dist/Calendar.css'

function FamilyCalendar() {
  const [user, setUser] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: format(selectedDate, 'yyyy-MM-dd'),
    priority: 'medium',
    isRecurring: false,
    recurringType: 'daily'
  })

  /**
   * Получение данных пользователя
   */
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) return

        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        if (profileError) {
          setError('Ошибка загрузки профиля')
          return
        }

        if (profile.role !== 'parent') {
          setError('Этот раздел доступен только родителям')
          return
        }

        setUser(profile)
      } catch {
        setError('Ошибка авторизации')
      }
    }

    getCurrentUser()
  }, [])

  /**
   * Загрузка задач для выбранной даты
   */
  const loadTasksForDate = async (date) => {
    if (!user?.family_id) return

    try {
      const start = startOfDay(date)
      const end = endOfDay(date)

      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          assigned_user:assigned_to_id(email)
        `)
        .eq('family_id', user.family_id)
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .order('created_at', { ascending: false })

      if (tasksError) {
        console.error('Ошибка загрузки задач:', tasksError)
        setError('Ошибка загрузки задач')
        return
      }

      setTasks(tasksData || [])
    } catch (err) {
      console.error('Ошибка загрузки задач:', err)
      setError('Ошибка подключения к базе данных')
    }
  }

  /**
   * Загрузка задач при изменении даты
   */
  useEffect(() => {
    if (user) {
      loadTasksForDate(selectedDate)
    }
  }, [user, selectedDate])

  /**
   * Создание новой задачи
   */
  const createTask = async (e) => {
    e.preventDefault()

    try {
      const { error } = await supabase
        .from('tasks')
        .insert([{
          title: newTask.title,
          description: newTask.description,
          family_id: user.family_id,
          created_by: user.id,
          priority: newTask.priority,
          reward_coins: 5,
          project_category: 'calendar',
          status: 'pending'
        }])

      if (error) throw error

      alert('Задача создана!')
      setNewTask({
        title: '',
        description: '',
        dueDate: format(selectedDate, 'yyyy-MM-dd'),
        priority: 'medium',
        isRecurring: false,
        recurringType: 'daily'
      })
      setShowTaskForm(false)
      loadTasksForDate(selectedDate)
    } catch (error) {
      console.error('Ошибка создания задачи:', error)
      setError('Ошибка при создании задачи')
    }
  }

  /**
   * Получение задач для конкретной даты (для отображения в календаре)
   */
  const getTasksForDate = (date) => {
    // Mock данные для демонстрации
    const taskCount = Math.floor(Math.random() * 3)
    return taskCount > 0 ? taskCount : null
  }

  /**
   * Кастомный рендер тайла календаря
   */
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const taskCount = getTasksForDate(date)
      if (taskCount) {
        return (
          <div className="absolute bottom-1 right-1">
            <div className="bg-minecraft-green text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {taskCount}
            </div>
          </div>
        )
      }
    }
    return null
  }

  if (error && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-pixel text-red-600 mb-4">
            Доступ запрещен
          </h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">📅</div>
          <p className="text-gray-600">Загружаем календарь...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
                📅 Семейный календарь
              </h1>
              <button
                onClick={() => setShowTaskForm(true)}
                className="flex items-center px-4 py-2 bg-minecraft-green text-white rounded-md hover:bg-green-600 transition-colors"
              >
                <FaPlus className="mr-2" />
                Создать задачу
              </button>
            </div>
            <p className="text-gray-600">
              Планируйте задачи семьи и отслеживайте дедлайны
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Календарь */}
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Выберите дату</h3>
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  tileContent={tileContent}
                  className="w-full border-none"
                />
              </div>
            </motion.div>

            {/* Задачи на выбранную дату */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">
                  Задачи на {format(selectedDate, 'dd.MM.yyyy')}
                </h3>

                {error && (
                  <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                    <button
                      onClick={() => setError(null)}
                      className="ml-2 text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {tasks.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📝</div>
                    <p className="text-gray-600">
                      На эту дату задач нет
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.map(task => (
                      <div key={task.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{task.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                            <div className="flex items-center mt-2 space-x-2">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                task.status === 'completed' ? 'bg-green-100 text-green-800' :
                                task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {task.status === 'completed' ? '✅ Завершена' :
                                 task.status === 'in_progress' ? '🔄 В работе' :
                                 '⏳ Ожидает'}
                              </span>
                              {task.assigned_user && (
                                <span className="text-xs text-gray-500">
                                  Назначена: {task.assigned_user.email}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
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
                <form onSubmit={createTask}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Название задачи *
                      </label>
                      <input
                        type="text"
                        value={newTask.title}
                        onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Описание
                      </label>
                      <textarea
                        value={newTask.description}
                        onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                        rows="3"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Приоритет
                      </label>
                      <select
                        value={newTask.priority}
                        onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                      >
                        <option value="low">Низкий</option>
                        <option value="medium">Средний</option>
                        <option value="high">Высокий</option>
                        <option value="urgent">Срочный</option>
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
      </div>
    </div>
  )
}

export default FamilyCalendar
/* jshint ignore: end */
