/* Файл: src/components/AchievementBadge.stories.jsx */
/* Назначение: Stories для компонента AchievementBadge */
/* Демонстрирует различные состояния достижений */

import { motion } from 'framer-motion'
import { FaTrophy, FaStar, FaMedal, FaCrown, FaFire, FaRocket } from 'react-icons/fa'

// Компонент для отображения бейджа достижения
const AchievementBadge = ({ achievement }) => {
  const isCompleted = achievement.unlocked
  const isInProgress = !achievement.unlocked && achievement.progress !== undefined
  const progressPercentage = isInProgress ? (achievement.progress / achievement.total) * 100 : 0

  return (
    <motion.div
      className={`p-4 rounded-lg border-2 ${
        isCompleted
          ? 'bg-green-50 border-green-200'
          : isInProgress
          ? 'bg-blue-50 border-blue-200'
          : 'bg-gray-50 border-gray-200'
      }`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: achievement.id * 0.1 }}
    >
      <div className="flex items-center space-x-4">
        <div className={`text-2xl ${isCompleted ? 'text-green-500' : isInProgress ? 'text-blue-500' : 'text-gray-400'}`}>
          {achievement.icon}
        </div>
        <div className="flex-1">
          <h4 className={`font-semibold ${
            isCompleted ? 'text-green-800' :
            isInProgress ? 'text-blue-800' :
            'text-gray-600'
          }`}>
            {achievement.title}
          </h4>
          <p className="text-sm text-gray-600">{achievement.description}</p>

          {/* Прогресс бар */}
          {isInProgress && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Прогресс</span>
                <span>{achievement.progress}/{achievement.total}</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div
                  className="bg-minecraft-green h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Дата получения */}
          {isCompleted && achievement.unlockedDate && (
            <p className="text-xs text-green-600 mt-1">
              Получено: {new Date(achievement.unlockedDate).toLocaleDateString('ru-RU')}
            </p>
          )}
        </div>

        {/* Статус иконка */}
        {isCompleted && (
          <div className="text-green-500">
            <FaMedal size={24} />
          </div>
        )}
        {isInProgress && (
          <div className="text-blue-500">
            <div className="animate-pulse">
              <FaStar size={20} />
            </div>
          </div>
        )}
        {!isCompleted && !isInProgress && (
          <div className="text-gray-400">
            <FaMedal size={24} />
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default {
  title: 'Components/AchievementBadge',
  component: AchievementBadge,
  parameters: {
    docs: {
      description: {
        component: 'Бейдж достижения с различными состояниями: заблокированное, в процессе, разблокированное.'
      }
    }
  },
  argTypes: {
    achievement: {
      control: 'object',
      description: 'Объект достижения с полями title, description, icon, unlocked, progress, total, unlockedDate'
    }
  }
}

// Разблокированное достижение
export const Unlocked = {
  args: {
    achievement: {
      id: 1,
      title: 'Первый шаг',
      description: 'Выполнить первую задачу',
      icon: <FaStar className="text-yellow-500" />,
      unlocked: true,
      unlockedDate: '2024-01-15',
      category: 'basic'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Достижение в процессе выполнения
export const InProgress = {
  args: {
    achievement: {
      id: 2,
      title: 'Мастер уборки',
      description: 'Выполнить 10 задач по уборке',
      icon: <FaTrophy className="text-blue-500" />,
      unlocked: false,
      progress: 7,
      total: 10,
      category: 'skill'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Заблокированное достижение
export const Locked = {
  args: {
    achievement: {
      id: 3,
      title: 'Суперзвезда',
      description: 'Набрать 100 звезд',
      icon: <FaCrown className="text-purple-500" />,
      unlocked: false,
      category: 'progress'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Достижение почти завершено
export const AlmostComplete = {
  args: {
    achievement: {
      id: 4,
      title: 'Огненный стрик',
      description: 'Выполнить задачи 7 дней подряд',
      icon: <FaFire className="text-red-500" />,
      unlocked: false,
      progress: 6,
      total: 7,
      category: 'streak'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Редкое достижение
export const RareAchievement = {
  args: {
    achievement: {
      id: 5,
      title: 'Легенда семьи',
      description: 'Получить все достижения в игре',
      icon: <FaRocket className="text-green-500" />,
      unlocked: false,
      progress: 15,
      total: 25,
      category: 'legendary'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Достижение с длинным описанием
export const LongDescription = {
  args: {
    achievement: {
      id: 6,
      title: 'Мастер домашних дел',
      description: 'Выполнить все виды домашних задач: уборку, готовку, уход за растениями, ремонт мелких вещей, организацию пространства. Показать ответственность и заботу о доме.',
      icon: <FaMedal className="text-blue-600" />,
      unlocked: true,
      unlockedDate: '2024-03-20',
      category: 'master'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}

// Новое достижение (только что разблокировано)
export const RecentlyUnlocked = {
  args: {
    achievement: {
      id: 7,
      title: 'Первый успех!',
      description: 'Поздравляем! Вы только что получили свое первое достижение!',
      icon: <FaStar className="text-yellow-500" />,
      unlocked: true,
      unlockedDate: new Date().toISOString().split('T')[0],
      category: 'milestone'
    }
  },
  render: (args) => <AchievementBadge achievement={args.achievement} />
}
