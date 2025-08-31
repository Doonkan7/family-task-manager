/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { FaChartBar, FaPlus, FaClock, FaGift } from 'react-icons/fa'

// =========================================
// ParentDashboard - ПАНЕЛЬ РОДИТЕЛЯ
// =========================================

// Константы для статусов задач
const TASK_STATUS = {
  pending: 'pending',
  in_progress: 'in_progress', 
  completed: 'completed',    // Ожидает подтверждения родителем
  confirmed: 'confirmed',
  rejected: 'rejected'
}

// Константы приоритетов задач
const TASK_PRIORITY = {
  low: { label: 'Низкий', color: 'text-green-600', bg: 'bg-green-100', icon: '🟢' },
  medium: { label: 'Средний', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: '🟡' },
  high: { label: 'Высокий', color: 'text-red-600', bg: 'bg-red-100', icon: '🔴' }
}

// Вкладки родительской панели
const PARENT_TABS = {
  overview: { id: 'overview', label: 'Обзор', icon: <FaChartBar className="text-blue-500" /> },
  create: { id: 'create', label: 'Создать задачу', icon: <FaPlus className="text-green-500" /> },
  pending: { id: 'pending', label: 'На проверке', icon: <FaClock className="text-orange-500" /> },
  rewards: { id: 'rewards', label: 'Управление наградами', icon: <FaGift className="text-purple-500" /> }
}

function ParentDashboard() {
  // Основное состояние компонента
  const [activeTab, setActiveTab] = useState('overview')
  const [user, setUser] = useState(null)
  const [familyChildren, setFamilyChildren] = useState([])
  const [pendingTasks, setPendingTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Состояние для создания новой задачи
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assigned_to_id: '',
    due_date: '',
    reward: {
      stars: 0,
      money: 0,
      screen_time: 0
    }
  })

  /**
   * Получение данных пользователя и проверка прав доступа
   */
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) {
          setError('Пользователь не авторизован')
          return
        }

        // Получаем профиль пользователя
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        if (profileError) {
          console.error('Ошибка получения профиля:', profileError)
          setError('Ошибка загрузки профиля пользователя')
          return
        }

        // Проверяем права доступа - только родители
        if (profile.role !== 'parent') {
          setError('Доступ запрещен. Этот раздел доступен только родителям.')
          return
        }

        setUser(profile)
      } catch (err) {
        console.error('Ошибка авторизации:', err)
        setError('Ошибка проверки авторизации')
      }
    }

    getCurrentUser()
  }, [])

  /**
   * Загрузка списка детей семьи
   */
  const loadFamilyChildren = async () => {
    if (!user?.family_id) return

    try {
      const { data: children, error: childrenError } = await supabase
        .from('users')
        .select('id, email, phone, created_at')
        .eq('family_id', user.family_id)
        .eq('role', 'child')
        .order('created_at', { ascending: true })

      if (childrenError) {
        console.error('Ошибка загрузки детей:', childrenError)
        setError('Ошибка загрузки списка детей')
        return
      }

      setFamilyChildren(children || [])
    } catch (err) {
      console.error('Ошибка при загрузке детей:', err)
      setError('Ошибка подключения к базе данных')
    }
  }

  /**
   * Загрузка задач ожидающих подтверждения
   */
  const loadPendingTasks = async () => {
    if (!user?.family_id) return

    try {
      const { data: tasks, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          assigned_user:assigned_to_id(email),
          created_user:assigned_by_id(email)
        `)
        .eq('family_id', user.family_id)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })

      if (tasksError) {
        console.error('Ошибка загрузки задач:', tasksError)
        setError('Ошибка загрузки задач на проверке')
        return
      }

      setPendingTasks(tasks || [])
    } catch (err) {
      console.error('Ошибка при загрузке задач:', err)
      setError('Ошибка подключения к базе данных')
    }
  }

  /**
   * Загрузка всех данных при изменении пользователя
   */
  useEffect(() => {
    if (user) {
      Promise.all([
        loadFamilyChildren(),
        loadPendingTasks()
      ]).finally(() => {
        setLoading(false)
      })
    }
  }, [user])

  // Если нет доступа - показываем ошибку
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

  // Индикатор загрузки
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">⚙️</div>
          <p className="text-gray-600">Загрузка панели управления...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Заголовок */}
        <div className="bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
              👑 Панель родителя
            </h1>
            <p className="text-gray-600">
              Управление задачами семьи • {familyChildren.length} детей
            </p>
          </div>
        </div>

        {/* Навигация по вкладкам */}
        <div className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex space-x-1">
              {Object.values(PARENT_TABS).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium rounded-t-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-minecraft-green text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon} {tab.label}
                  {tab.id === 'pending' && pendingTasks.length > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      {pendingTasks.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Контент вкладок */}
        <div className="px-4 py-6">
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
          {/* Вкладка: Обзор семьи */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Карточка: Дети в семье */}
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-pixel text-minecraft-green mb-4">
                    👨‍👩‍👧‍👦 Дети в семье
                  </h3>
                  {familyChildren.length > 0 ? (
                    <div className="space-y-2">
                      {familyChildren.map(child => (
                        <div key={child.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">{child.email}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(child.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">Детей пока нет</p>
                  )}
                </div>

                {/* Карточка: Задачи на проверке */}
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-pixel text-minecraft-green mb-4">
                    ⏳ Ожидают проверки
                  </h3>
                  <div className="text-3xl font-bold text-yellow-600">
                    {pendingTasks.length}
                  </div>
                  <p className="text-sm text-gray-500">
                    задач требуют вашего внимания
                  </p>
                </div>

                {/* Карточка: Быстрые действия */}
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-pixel text-minecraft-green mb-4">
                    ⚡ Быстрые действия
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setActiveTab('create')}
                      className="w-full text-left px-3 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                    >
                      ➕ Создать задачу
                    </button>
                    <button
                      onClick={() => setActiveTab('pending')}
                      className="w-full text-left px-3 py-2 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
                    >
                      👀 Проверить задачи
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Вкладка: Создание задачи */}
          {activeTab === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-2xl font-pixel text-minecraft-green mb-6">
                  ➕ Создать новую задачу
                </h2>

                <form className="space-y-6">
                  {/* Основная информация о задаче */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Название задачи *
                      </label>
                      <input
                        type="text"
                        value={newTask.title}
                        onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Например: Убрать комнату"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Назначить ребенку *
                      </label>
                      <select
                        value={newTask.assigned_to_id}
                        onChange={(e) => setNewTask(prev => ({ ...prev, assigned_to_id: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                        required
                      >
                        <option value="">Выберите ребенка</option>
                        {familyChildren.map(child => (
                          <option key={child.id} value={child.id}>
                            {child.email}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Кнопки управления */}
                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={() => {
                        setNewTask({
                          title: '',
                          description: '',
                          priority: 'medium',
                          assigned_to_id: '',
                          due_date: '',
                          reward: { stars: 0, money: 0, screen_time: 0 }
                        })
                      }}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Очистить
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-minecraft-green text-white rounded-md hover:bg-green-600 transition-colors"
                    >
                      Создать задачу (функция в разработке)
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {/* Вкладка: Задачи на проверке */}
          {activeTab === 'pending' && (
            <motion.div
              key="pending"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h2 className="text-2xl font-pixel text-minecraft-green mb-6">
                ⏳ Задачи на проверке ({pendingTasks.length})
              </h2>

              {pendingTasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">✅</div>
                  <h3 className="text-xl font-pixel text-minecraft-green mb-2">
                    Все задачи проверены!
                  </h3>
                  <p className="text-gray-600">
                    Нет задач, ожидающих вашего подтверждения.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingTasks.map(task => (
                    <div key={task.id} className="bg-white p-6 rounded-lg shadow">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {task.title}
                      </h3>
                      <p className="text-gray-600">
                        Выполнил: {task.assigned_user?.email}
                      </p>
                      <div className="flex justify-end space-x-3 mt-4">
                        <button className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50">
                          ❌ Отклонить
                        </button>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                          ✅ Подтвердить
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Вкладка: Управление наградами */}
          {activeTab === 'rewards' && (
            <motion.div
              key="rewards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="space-y-6">
                <h2 className="text-2xl font-pixel text-minecraft-green mb-6">
                  🎁 Управление наградами семьи
                </h2>

                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🎁</div>
                  <h3 className="text-xl font-pixel text-minecraft-green mb-2">
                    Система наград
                  </h3>
                  <p className="text-gray-600">
                    Функционал управления наградами в разработке
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default ParentDashboard
/* jshint ignore: end */
