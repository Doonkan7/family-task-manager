/* Файл: src/components/Tasks.jsx */
/* Компонент для отображения и управления задачами пользователя */
/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'

// React Icons
import {
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaCamera,
  FaPlay,
  FaPaperPlane,
  FaTimes,
  FaUser,
  FaStar,
  FaCoins,
  FaGamepad
} from 'react-icons/fa'

// Константы для статусов задач
const TASK_STATUS = {
  pending: 'pending',        // Ожидает выполнения
  in_progress: 'in_progress', // В процессе
  completed: 'completed',    // Выполнена (ожидает подтверждения)
  confirmed: 'confirmed',    // Подтверждена родителем
  rejected: 'rejected'       // Отклонена родителем
}

// Константы приоритетов
const TASK_PRIORITY = {
  low: {
    label: 'Низкий',
    color: 'text-success-green',
    bg: 'bg-green-50',
    border: 'border-success-green',
    icon: FaClock
  },
  medium: {
    label: 'Средний',
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
    border: 'border-yellow-400',
    icon: FaExclamationTriangle
  },
  high: {
    label: 'Высокий',
    color: 'text-error-red',
    bg: 'bg-red-50',
    border: 'border-error-red',
    icon: FaExclamationTriangle
  }
}

// Статусы задач с иконками
const TASK_STATUS_CONFIG = {
  pending: {
    label: 'Ожидает',
    color: 'text-accent-gray-dark',
    bg: 'bg-gray-50',
    border: 'border-accent-gray',
    icon: FaClock
  },
  in_progress: {
    label: 'В процессе',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-400',
    icon: FaPlay
  },
  completed: {
    label: 'На проверке',
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
    border: 'border-yellow-400',
    icon: FaCheckCircle
  },
  confirmed: {
    label: 'Подтверждена',
    color: 'text-success-green',
    bg: 'bg-green-50',
    border: 'border-success-green',
    icon: FaCheckCircle
  },
  rejected: {
    label: 'Отклонена',
    color: 'text-error-red',
    bg: 'bg-red-50',
    border: 'border-error-red',
    icon: FaTimes
  }
}

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [uploadingFiles, setUploadingFiles] = useState({}) // для отслеживания загрузки файлов

  // Получение текущего пользователя
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) return

        // Получаем профиль пользователя из таблицы users
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        if (profileError) {
          setError('Ошибка загрузки профиля: ' + profileError.message)
          return
        }

        setUser(profile)
      } catch (err) {
        setError('Ошибка аутентификации: ' + err.message)
      }
    }

    getCurrentUser()
  }, [])

  // Загрузка задач пользователя
  useEffect(() => {
    if (!user?.id) return

    const fetchTasks = async () => {
      try {
        setLoading(true)
        
        // Получаем задачи, назначенные текущему пользователю
        const { data: tasksData, error: tasksError } = await supabase
          .from('tasks')
          .select(`
            *,
            assigned_by:assigned_by_id(id, email, role),
            family:family_id(family_name)
          `)
          .eq('assigned_to_id', user.id)
          .order('created_at', { ascending: false })

        if (tasksError) {
          setError('Ошибка загрузки задач: ' + tasksError.message)
          return
        }

        setTasks(tasksData || [])
      } catch (err) {
        setError('Неожиданная ошибка: ' + err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()

    // Подписка на изменения в таблице tasks
    const filterString = `assigned_to_id=eq.${user.id}`
    const subscriptionConfig = {
      event: '*',
      schema: 'public',
      table: 'tasks',
      filter: filterString
    }

    const tasksSubscription = supabase
      .channel('tasks_changes')
      .on('postgres_changes', subscriptionConfig,
        (payload) => {
          console.log('Изменения в задачах:', payload)
          fetchTasks() // Перезагружаем задачи при изменениях
        }
      )
      .subscribe()

    return () => {
      tasksSubscription.unsubscribe()
    }
  }, [user])
  // Функция загрузки фото-доказательства
  const uploadProofPhoto = async (taskId, file) => {
    try {
      setUploadingFiles(prev => ({ ...prev, [taskId]: true }))

      // Генерируем уникальное имя файла
      const fileExt = file.name.split('.').pop()
      const fileName = `${taskId}_${Date.now()}.${fileExt}`
      const filePath = `task-proofs/${fileName}`

      // Загружаем файл в Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('task-proofs')
        .upload(filePath, file)

      if (uploadError) {
        throw new Error('Ошибка загрузки файла: ' + uploadError.message)
      }

      // Получаем публичную ссылку на файл
      const { data: { publicUrl } } = supabase.storage
        .from('task-proofs')
        .getPublicUrl(filePath)

      return { filePath, publicUrl }
    } catch (err) {
      console.error('Ошибка загрузки файла:', err)
      throw err
    } finally {
      setUploadingFiles(prev => ({ ...prev, [taskId]: false }))
    }
  }

  // Функция завершения задачи
  const completeTask = async (taskId, proofFile = null) => {
    try {
      let proofUrl = null

      // Если есть фото-доказательство, загружаем его
      if (proofFile) {
        const uploadResult = await uploadProofPhoto(taskId, proofFile)
        proofUrl = uploadResult.publicUrl
      }

      // Обновляем статус задачи
      const { error: updateError } = await supabase
        .from('tasks')
        .update({
          status: TASK_STATUS.completed,
          proof_url: proofUrl,
          completed_at: new Date().toISOString()
        })
        .eq('id', taskId)

      if (updateError) {
        throw new Error('Ошибка обновления задачи: ' + updateError.message)
      }

      // Обновляем локальное состояние
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, status: TASK_STATUS.completed, proof_url: proofUrl, completed_at: new Date().toISOString() }
          : task
      ))

    } catch (err) {
      setError(err.message)
    }
  }

  // Функция начала выполнения задачи
  const startTask = async (taskId) => {
    try {
      const { error: updateError } = await supabase
        .from('tasks')
        .update({
          status: TASK_STATUS.in_progress,
          started_at: new Date().toISOString()
        })
        .eq('id', taskId)

      if (updateError) {
        throw new Error('Ошибка обновления задачи: ' + updateError.message)
      }

      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, status: TASK_STATUS.in_progress, started_at: new Date().toISOString() }
          : task
      ))

    } catch (err) {
      setError(err.message)
    }
  }

  // Компонент карточки задачи
  const TaskCard = ({ task }) => {
    const [showPhotoUpload, setShowPhotoUpload] = useState(false)
    const [selectedFile, setSelectedFile] = useState(null)

    const priority = TASK_PRIORITY[task.priority] || TASK_PRIORITY.medium
    const status = TASK_STATUS_CONFIG[task.status] || TASK_STATUS_CONFIG.pending
    const isUploading = uploadingFiles[task.id]
    const PriorityIcon = priority.icon
    const StatusIcon = status.icon

    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file) {
        setSelectedFile(file)
      }
    }

    const handleCompleteWithPhoto = async () => {
      if (selectedFile) {
        await completeTask(task.id, selectedFile)
        setSelectedFile(null)
        setShowPhotoUpload(false)
      }
    }

    const formatReward = (reward) => {
      if (!reward) return 'Без награды'

      const parts = []
      if (reward.stars > 0) parts.push(`${reward.stars} ⭐`)
      if (reward.money > 0) parts.push(`${reward.money}₽ 💰`)
      if (reward.screen_time > 0) parts.push(`${reward.screen_time}мин 🎮`)

      return parts.length > 0 ? parts.join(', ') : 'Без награды'
    }

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="card mb-4"
      >
        {/* Header с приоритетом и статусом */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            <div className={`status-indicator ${priority === TASK_PRIORITY.high ? 'status-error' :
                                               priority === TASK_PRIORITY.medium ? 'status-pending' :
                                               'status-success'}`}>
              <PriorityIcon className="text-sm" />
            </div>
            <div>
              <h3 className="text-heading text-lg font-semibold text-text-black">
                {task.title}
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <PriorityIcon className={`text-sm ${priority.color}`} />
                <span className={`text-body text-xs font-medium ${priority.color}`}>
                  {priority.label} приоритет
                </span>
              </div>
            </div>
          </div>

          {/* Статус с иконкой */}
          <motion.div
            className={`px-3 py-1 rounded-button flex items-center space-x-2 ${status.bg} ${status.border} border`}
            whileHover={{ scale: 1.05 }}
          >
            <StatusIcon className={`text-sm ${status.color}`} />
            <span className={`text-body text-xs font-medium ${status.color}`}>
              {status.label}
            </span>
          </motion.div>
        </div>

        {/* Описание задачи */}
        {task.description && (
          <div className="chat-bubble chat-bubble-left mb-4">
            <p className="text-body text-sm text-text-black leading-relaxed">
              {task.description}
            </p>
          </div>
        )}

        {/* Информация о награде */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-card p-3 mb-4">
          <div className="flex items-center space-x-2">
            <FaCoins className="text-yellow-600" />
            <span className="text-body text-sm font-medium text-yellow-800">
              Награда: {formatReward(task.reward)}
            </span>
          </div>
        </div>

        {/* Дедлайн */}
        {task.due_date && (
          <div className="flex items-center space-x-2 text-body text-sm text-accent-gray-dark mb-4">
            <FaClock className="text-sm" />
            <span>Срок: {new Date(task.due_date).toLocaleDateString('ru-RU')}</span>
          </div>
        )}

        {/* Кнопки действий */}
        <div className="flex flex-wrap gap-3">
          {task.status === TASK_STATUS.pending && (
            <motion.button
              onClick={() => startTask(task.id)}
              className="btn btn-primary flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaPlay className="text-sm" />
              <span className="text-xs">Начать</span>
            </motion.button>
          )}

          {task.status === TASK_STATUS.in_progress && (
            <>
              <motion.button
                onClick={() => setShowPhotoUpload(!showPhotoUpload)}
                className="btn btn-success flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaCamera className="text-sm" />
                <span className="text-xs">Завершить</span>
              </motion.button>
              <motion.button
                onClick={() => completeTask(task.id)}
                className="btn btn-primary flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaPaperPlane className="text-sm" />
                <span className="text-xs">Без фото</span>
              </motion.button>
            </>
          )}
        </div>

        {/* Интерфейс загрузки фото */}
        <AnimatePresence>
          {showPhotoUpload && task.status === TASK_STATUS.in_progress && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 p-4 bg-secondary-bg rounded-card border-2 border-dashed border-accent-gray"
            >
              <div className="flex items-center space-x-2 mb-4">
                <FaCamera className="text-accent-gray-dark" />
                <h4 className="text-body text-sm font-semibold text-text-black">
                  Загрузить фото-доказательство
                </h4>
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="mb-3 block w-full text-sm text-accent-gray-dark file:mr-4 file:py-2 file:px-4 file:rounded-button file:border-0 file:text-sm file:font-medium file:bg-accent-gray file:text-text-black hover:file:bg-accent-gray-dark"
              />

              {selectedFile && (
                <div className="mb-4">
                  <p className="text-body text-sm text-accent-gray-dark mb-2">
                    Выбран файл: {selectedFile.name}
                  </p>
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="Preview"
                    className="max-w-xs max-h-32 object-cover rounded-card border border-accent-gray"
                  />
                </div>
              )}

              <div className="flex space-x-3">
                <motion.button
                  onClick={handleCompleteWithPhoto}
                  disabled={!selectedFile || isUploading}
                  className="flex-1 btn btn-success flex items-center justify-center space-x-2 disabled:opacity-50"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaPaperPlane className="text-sm" />
                  <span className="text-xs">
                    {isUploading ? 'Загрузка...' : 'Отправить'}
                  </span>
                </motion.button>
                <motion.button
                  onClick={() => {
                    setShowPhotoUpload(false)
                    setSelectedFile(null)
                  }}
                  className="btn btn-error flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaTimes className="text-sm" />
                  <span className="text-xs">Отмена</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Отображение загруженного фото */}
        {task.proof_url && (
          <div className="mt-4">
            <div className="flex items-center space-x-2 mb-3">
              <FaCamera className="text-success-green" />
              <h4 className="text-body text-sm font-semibold text-text-black">
                Фото-доказательство
              </h4>
            </div>
            <img
              src={task.proof_url}
              alt="Доказательство выполнения"
              className="max-w-xs max-h-32 object-cover rounded-card border border-accent-gray shadow-sm"
            />
          </div>
        )}

        {/* Комментарий при отклонении */}
        {task.status === TASK_STATUS.rejected && task.rejection_reason && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 p-3 bg-red-50 border border-error-red rounded-card"
          >
            <div className="flex items-center space-x-2 mb-2">
              <FaTimes className="text-error-red" />
              <h4 className="text-body text-sm font-semibold text-error-red">
                Причина отклонения
              </h4>
            </div>
            <p className="text-body text-sm text-error-red leading-relaxed">
              {task.rejection_reason}
            </p>
          </motion.div>
        )}
      </motion.div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 min-h-screen bg-gray-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-minecraft-green border-t-transparent rounded-full"
        />
        <span className="ml-3 text-gray-600 font-medium">
          Загружаем задачи...
        </span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-6 rounded-lg shadow text-center max-w-md"
        >
          <div className="text-4xl mb-4 text-red-500">
            ❌
          </div>
          <h2 className="font-pixel text-lg font-bold text-gray-900 mb-4">
            Ошибка
          </h2>
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          <motion.button
            onClick={() => window.location.reload()}
            className="bg-minecraft-green text-white rounded-md hover:bg-green-600 px-4 py-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Перезагрузить
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="font-pixel text-2xl font-bold text-minecraft-green mb-2">
            Мои задачи
          </h1>
          <p className="text-gray-600">
            Управляйте своими задачами и отслеживайте прогресс
          </p>
        </motion.div>

        {/* Tasks List */}
        {tasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card text-center py-12"
          >
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-heading text-lg font-semibold text-text-black mb-2">
              Задач пока нет
            </h3>
            <p className="text-body text-accent-gray-dark leading-relaxed">
              Родители еще не назначили вам задания. Проверьте позже!
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {tasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

export default Tasks
/* jshint ignore: end */
