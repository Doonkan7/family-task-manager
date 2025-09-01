/* Файл: src/components/ProjectSection.stories.jsx */
/* Назначение: Stories для компонента ProjectSection */
/* Демонстрирует секцию проекта с различными состояниями и содержимым */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaFolder, FaFile, FaCode, FaBug, FaCheck, FaClock, FaExclamationTriangle, FaUsers } from 'react-icons/fa'

// Компонент для демонстрации секции проекта
const ProjectSection = ({ title, description, status, progress, team, tasks, variant }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const getStatusStyles = () => {
    switch (status) {
      case 'active':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: <FaCheck className="text-green-500" />
        }
      case 'in_progress':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          icon: <FaClock className="text-blue-500" />
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: <FaExclamationTriangle className="text-yellow-500" />
        }
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: <FaBug className="text-red-500" />
        }
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: <FaFile className="text-gray-500" />
        }
    }
  }

  const styles = getStatusStyles()

  const getVariantIcon = () => {
    switch (variant) {
      case 'code':
        return <FaCode className="text-purple-500" />
      case 'folder':
        return <FaFolder className="text-orange-500" />
      case 'team':
        return <FaUsers className="text-blue-500" />
      default:
        return <FaFile className="text-gray-500" />
    }
  }

  return (
    <motion.div
      className={`p-6 rounded-lg border-2 ${styles.bg} ${styles.border} cursor-pointer`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="text-xl">
            {getVariantIcon()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${styles.bg} ${styles.text}`}>
            {status === 'active' && 'Активен'}
            {status === 'in_progress' && 'В работе'}
            {status === 'warning' && 'Предупреждение'}
            {status === 'error' && 'Ошибка'}
            {status === 'default' && 'По умолчанию'}
          </div>
          {styles.icon}
        </div>
      </div>

      {/* Прогресс бар */}
      {progress !== undefined && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Прогресс</span>
            <span>{progress}%</span>
          </div>
          <div className="bg-gray-200 rounded-full h-2">
            <div
              className="bg-minecraft-green h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Команда */}
      {team && team.length > 0 && (
        <div className="mb-4">
          <div className="text-sm font-medium text-gray-700 mb-2">Команда:</div>
          <div className="flex flex-wrap gap-2">
            {team.map((member, index) => (
              <div key={index} className="flex items-center space-x-2 bg-white px-3 py-1 rounded-full text-sm">
                <div className="w-6 h-6 bg-minecraft-green rounded-full flex items-center justify-center text-white text-xs">
                  {member.avatar || member.name.charAt(0)}
                </div>
                <span>{member.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Задачи */}
      {tasks && tasks.length > 0 && (
        <motion.div
          initial={false}
          animate={{ height: isExpanded ? 'auto' : 0, opacity: isExpanded ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="pt-4 border-t border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-2">Задачи:</div>
            <div className="space-y-2">
              {tasks.map((task, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-white text-xs ${
                    task.completed ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    {task.completed ? '✓' : '○'}
                  </div>
                  <span className={task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Индикатор развертывания */}
      {tasks && tasks.length > 0 && (
        <div className="mt-4 text-center">
          <button className="text-sm text-minecraft-green hover:underline">
            {isExpanded ? 'Свернуть' : 'Показать задачи'}
          </button>
        </div>
      )}
    </motion.div>
  )
}

export default {
  title: 'Components/ProjectSection',
  component: ProjectSection,
  parameters: {
    docs: {
      description: {
        component: 'Секция проекта с информацией о статусе, прогрессе и команде.'
      }
    }
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Название проекта'
    },
    description: {
      control: 'text',
      description: 'Описание проекта'
    },
    status: {
      control: { type: 'select', options: ['active', 'in_progress', 'warning', 'error', 'default'] },
      description: 'Статус проекта'
    },
    progress: {
      control: { type: 'number', min: 0, max: 100 },
      description: 'Процент выполнения'
    },
    variant: {
      control: { type: 'select', options: ['default', 'code', 'folder', 'team'] },
      description: 'Вариант отображения'
    }
  }
}

// Базовая секция проекта
export const Default = {
  args: {
    title: 'Разработка нового функционала',
    description: 'Создание системы управления задачами для семей',
    status: 'in_progress',
    progress: 75,
    variant: 'code',
    team: [
      { name: 'Анна', avatar: 'А' },
      { name: 'Борис', avatar: 'Б' },
      { name: 'Владимир', avatar: 'В' }
    ],
    tasks: [
      { title: 'Дизайн интерфейса', completed: true },
      { title: 'Разработка API', completed: true },
      { title: 'Тестирование', completed: false },
      { title: 'Документация', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Активный проект
export const Active = {
  args: {
    title: 'Обновление дизайна',
    description: 'Модернизация пользовательского интерфейса',
    status: 'active',
    progress: 100,
    variant: 'folder',
    team: [
      { name: 'Дизайнер', avatar: 'Д' },
      { name: 'Фронтенд', avatar: 'Ф' }
    ],
    tasks: [
      { title: 'Создание макетов', completed: true },
      { title: 'Верстка компонентов', completed: true },
      { title: 'Интеграция', completed: true }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Проект с предупреждением
export const Warning = {
  args: {
    title: 'Исправление багов',
    description: 'Устранение найденных ошибок в системе',
    status: 'warning',
    progress: 30,
    variant: 'code',
    team: [
      { name: 'Тестировщик', avatar: 'Т' },
      { name: 'Разработчик', avatar: 'Р' }
    ],
    tasks: [
      { title: 'Анализ багов', completed: true },
      { title: 'Исправление критических', completed: false },
      { title: 'Регрессионное тестирование', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Проект с ошибкой
export const Error = {
  args: {
    title: 'Интеграция платежей',
    description: 'Подключение системы оплаты',
    status: 'error',
    progress: 0,
    variant: 'folder',
    team: [
      { name: 'Бэкенд', avatar: 'Б' },
      { name: 'Девопс', avatar: 'Д' }
    ],
    tasks: [
      { title: 'Выбор провайдера', completed: false },
      { title: 'Настройка API', completed: false },
      { title: 'Тестирование транзакций', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Проект без прогресса
export const NoProgress = {
  args: {
    title: 'Планирование релиза',
    description: 'Подготовка к следующему релизу продукта',
    status: 'default',
    variant: 'team',
    team: [
      { name: 'ПМ', avatar: 'П' },
      { name: 'Дизайнер', avatar: 'Д' },
      { name: 'Разработчик', avatar: 'Р' },
      { name: 'Тестировщик', avatar: 'Т' }
    ],
    tasks: [
      { title: 'Анализ требований', completed: false },
      { title: 'Планирование спринта', completed: false },
      { title: 'Оценка трудозатрат', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Проект без команды
export const NoTeam = {
  args: {
    title: 'Документация API',
    description: 'Создание технической документации',
    status: 'in_progress',
    progress: 50,
    variant: 'default',
    tasks: [
      { title: 'Описание эндпоинтов', completed: true },
      { title: 'Примеры запросов', completed: false },
      { title: 'Генерация документации', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Проект без задач
export const NoTasks = {
  args: {
    title: 'Исследование рынка',
    description: 'Анализ конкурентов и потребностей пользователей',
    status: 'active',
    progress: 85,
    variant: 'folder',
    team: [
      { name: 'Аналитик', avatar: 'А' },
      { name: 'Маркетолог', avatar: 'М' }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}

// Большая команда
export const LargeTeam = {
  args: {
    title: 'Корпоративный проект',
    description: 'Разработка системы для крупной компании',
    status: 'in_progress',
    progress: 60,
    variant: 'team',
    team: [
      { name: 'Менеджер', avatar: 'М' },
      { name: 'Дизайнер', avatar: 'Д' },
      { name: 'Фронтенд', avatar: 'Ф' },
      { name: 'Бэкенд', avatar: 'Б' },
      { name: 'Тестировщик', avatar: 'Т' },
      { name: 'Девопс', avatar: 'Д' },
      { name: 'Аналитик', avatar: 'А' }
    ],
    tasks: [
      { title: 'Техническое задание', completed: true },
      { title: 'Архитектура системы', completed: true },
      { title: 'Прототип интерфейса', completed: false },
      { title: 'Разработка MVP', completed: false }
    ]
  },
  render: (args) => <ProjectSection {...args} />
}
