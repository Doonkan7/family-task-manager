/*
 * Файл: src/components/FamilyTaskInterface.jsx
 * Назначение: Главный интерфейс приложения Family Task с чипсами в Minecraft-стиле
 *
 * Функции:
 * - Объединяет все компоненты интерфейса
 * - Управляет состоянием фильтров и навигации
 * - Реализует систему чипсов для фильтрации контента
 * - Интегрирует с существующей системой Supabase
 */

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

import { supabase } from '../lib/supabase'

// Импорт компонентов
import HeaderComponent from './HeaderComponent'
import ChipContainer from './ChipContainer'
import ProjectSection from './ProjectSection'
import MessageInput from './MessageInput'
import TaskList from './TaskList'
import NotificationCenter from './NotificationCenter'
import StatusPanel from './StatusPanel'

export default function FamilyTaskInterface({ user, family }) {
  // Состояние интерфейса
  const [activeFilter, setActiveFilter] = useState('all-tasks')
  const [selectedProjects, setSelectedProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Состояние пользователя и семьи
  const [userProfile, setUserProfile] = useState(user)
  const [familyData, setFamilyData] = useState(family)
  const [walletBalance, setWalletBalance] = useState(0)
  const [todayTasksStats, setTodayTasksStats] = useState({ completed: 0, total: 0 })

  // Загрузка данных из Supabase
  useEffect(() => {
    if (user?.id) {
      loadTasks()
      loadWalletBalance()
    }
  }, [user, userProfile])

  // Real-time подписки
  useEffect(() => {
    if (!user?.id || !userProfile?.family_id) return

    // Подписка на изменения задач
    const tasksSubscription = supabase
      .channel('tasks-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'tasks',
        filter: `family_id=eq.${userProfile.family_id}`
      }, (payload) => {
        console.log('Изменение в задачах:', payload)
        loadTasks() // Перезагружаем задачи при изменениях
      })
      .subscribe()

    // Подписка на изменения истории (награды)
    const historySubscription = supabase
      .channel('history-changes')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'history',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        console.log('Новая награда:', payload)
        // Обновляем баланс при получении награды
        if (payload.new.type === 'reward') {
          setWalletBalance(prev => prev + payload.new.amount)
        }
      })
      .subscribe()

    // Очистка подписок при размонтировании
    return () => {
      tasksSubscription.unsubscribe()
      historySubscription.unsubscribe()
    }
  }, [user?.id, userProfile?.family_id])

  // Загрузка профиля пользователя
  const loadUserData = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*, families(*)')
        .eq('id', user.id)
        .single()

      if (error) throw error

      setUserProfile(data)
      if (data.families) {
        setFamilyData(data.families)
      }
    } catch (err) {
      console.error('Ошибка загрузки данных пользователя:', err)
      setError('Не удалось загрузить данные пользователя')
    }
  }

  // Загрузка задач из Supabase
  const loadTasks = async () => {
    try {
      setLoading(true)

      // Проверяем наличие family_id
      if (!userProfile?.family_id) {
        console.log('Пользователь не имеет family_id, пропускаем загрузку задач')
        setTasks([])
        setTodayTasksStats({ completed: 0, total: 0 })
        return
      }

      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('family_id', userProfile.family_id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setTasks(data || [])

      // Рассчитываем статистику за сегодня
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayTasks = data?.filter(task => {
        const taskDate = new Date(task.created_at)
        taskDate.setHours(0, 0, 0, 0)
        return taskDate.getTime() === today.getTime()
      }) || []

      const completed = todayTasks.filter(task => task.status === 'completed').length
      setTodayTasksStats({ completed, total: todayTasks.length })

    } catch (err) {
      console.error('Ошибка загрузки задач:', err)
      setError('Не удалось загрузить задачи')
    } finally {
      setLoading(false)
    }
  }

  // Загрузка баланса кошелька
  const loadWalletBalance = async () => {
    try {
      // Попробуем загрузить баланс из history таблицы
      // Если столбец amount не существует, используем значение по умолчанию
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .eq('user_id', user.id)
        .limit(10)

      if (error) {
        console.warn('Не удалось загрузить историю наград:', error.message)
        // Устанавливаем баланс по умолчанию
        setWalletBalance(0)
        return
      }

      // Если данные есть, попробуем рассчитать баланс
      if (data && data.length > 0) {
        // Проверяем структуру данных и рассчитываем баланс
        const totalBalance = data.reduce((sum, record) => {
          // Если есть amount, используем его, иначе 5 по умолчанию
          const amount = record.amount || 5
          return sum + amount
        }, 0)
        setWalletBalance(totalBalance)
      } else {
        setWalletBalance(0)
      }
    } catch (err) {
      console.warn('Ошибка при загрузке баланса:', err.message)
      // Устанавливаем 0 если нет данных или ошибка
      setWalletBalance(0)
    }
  }

  // Обработчики событий
  const handleFilterChange = (filterType) => {
    setActiveFilter(filterType)
  }

  const handleProjectToggle = (projectId) => {
    setSelectedProjects(prev =>
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    )
  }

  // Создание новой задачи
  const handleAddTask = async () => {
    try {
      console.log('handleAddTask: Starting task creation')
      console.log('handleAddTask: userProfile:', userProfile)
      console.log('handleAddTask: family_id:', userProfile?.family_id)

      if (!userProfile?.family_id) {
        console.error('handleAddTask: No family_id available')
        setError('Невозможно создать задачу - отсутствует семья')
        return
      }

      const taskData = {
        title: 'Новая задача',
        description: 'Описание задачи',
        family_id: userProfile.family_id,
        created_by: userProfile.id,
        assigned_to: null,
        status: 'pending',
        priority: 'medium',
        reward_coins: 5,
        project_category: 'general'
      }

      console.log('handleAddTask: Task data to insert:', taskData)

      const { data, error } = await supabase
        .from('tasks')
        .insert([taskData])
        .select()
        .single()

      console.log('handleAddTask: Insert response:', { data, error })

      if (error) {
        console.error('handleAddTask: Database error:', error)
        throw error
      }

      // Обновляем список задач
      setTasks(prev => [data, ...prev])
      
      // Обновляем статистику
      setTodayTasksStats(prev => ({ ...prev, total: prev.total + 1 }))
      
      console.log('handleAddTask: Task created successfully:', data)
    } catch (err) {
      console.error('handleAddTask: Error creating task:', err)
      setError(`Не удалось создать задачу: ${err.message}`)
    }
  }

  // Завершение задачи
  const handleTaskComplete = async (taskId) => {
    try {
      // Получаем задачу перед обновлением
      const task = tasks.find(t => t.id === taskId)
      if (!task) return

      const { data, error } = await supabase
        .from('tasks')
        .update({ 
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', taskId)
        .select()
        .single()

      if (error) throw error

      // Обновляем задачу в локальном состоянии
      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, status: 'completed', completed_at: data.completed_at } : t
      ))

      // Добавляем награду в историю
      if (task.reward_coins > 0) {
        await supabase
          .from('history')
          .insert([{
            user_id: task.assigned_to || userProfile?.id,
            type: 'reward',
            amount: task.reward_coins,
            description: `Награда за выполнение задачи: ${task.title}`,
            task_id: taskId
          }])

        // Обновляем баланс
        setWalletBalance(prev => prev + task.reward_coins)
      }

      // Обновляем статистику
      setTodayTasksStats(prev => ({ ...prev, completed: prev.completed + 1 }))

    } catch (err) {
      console.error('Ошибка завершения задачи:', err)
      setError('Не удалось завершить задачу')
    }
  }

  const handleSendMessage = (message) => {
    // Логика отправки сообщения - можно интегрировать с Supabase для хранения сообщений
    console.log('Отправка сообщения:', message)
  }

  // Обработка ошибок и загрузки
  if (loading) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center p-4">
        <motion.div
          className="card text-center max-w-md mx-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            🔄
          </motion.div>
          <h2 className="text-heading text-xl font-semibold text-text-black mb-2">
            Загрузка...
          </h2>
          <p className="text-body text-accent-gray-dark">
            Подготовка семейного интерфейса
          </p>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center p-4">
        <motion.div
          className="card text-center max-w-md mx-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-4xl mb-4 text-error-red">❌</div>
          <h2 className="text-heading text-xl font-bold text-text-black mb-4">
            Ошибка
          </h2>
          <p className="text-body text-accent-gray-dark mb-6">
            {error}
          </p>
          <motion.button
            onClick={() => {
              setError(null)
              loadTasks()
              loadUserData()
              loadWalletBalance()
            }}
            className="btn btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Повторить загрузку
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-primary-bg">
      <div className="w-full max-w-sm sm:max-w-md lg:max-w-2xl xl:max-w-4xl 2xl:max-w-5xl mx-auto bg-secondary-bg min-h-screen shadow-lg">
        {/* Заголовок приложения */}
        <HeaderComponent />

        {/* Навигационные чипсы */}
        <ChipContainer
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
        />

        {/* Секция проектов */}
        <ProjectSection
          selectedProjects={selectedProjects}
          onProjectToggle={handleProjectToggle}
        />

        {/* Уведомления */}
        <NotificationCenter />

        {/* Поле ввода сообщений */}
        <MessageInput onSendMessage={handleSendMessage} />

        {/* Список задач */}
        <TaskList
          tasks={tasks}
          filterType={activeFilter}
          selectedProjects={selectedProjects}
          onAddTask={handleAddTask}
          onTaskComplete={handleTaskComplete}
        />

        {/* Статусная панель */}
        <StatusPanel
          todayTasks={todayTasksStats}
          walletBalance={walletBalance}
          userName={user?.email?.split('@')[0] || 'Пользователь'}
          familyName={family?.name || 'Семья'}
          userRole={user?.role || 'ребенок'}
        />
      </div>
    </div>
  )
}
