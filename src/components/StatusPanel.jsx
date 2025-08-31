/*
 * Файл: src/components/StatusPanel.jsx
 * Назначение: Современная панель статуса с индикатором прогресса и балансом кошелька
 *
 * Функции:
 * - Индикатор выполнения задач (0 / 0 сегодня)
 * - Баланс кошелька (0 ⓒ в кошельке)
 * - Информация о текущем пользователе
 * - Информация о регистрации в семье
 * - Минималистичный дизайн с новыми шрифтами
 */

import { motion } from 'framer-motion'
import { FaCheckCircle, FaCoins, FaUser, FaUsers } from 'react-icons/fa'

export default function StatusPanel({
  todayTasks = { completed: 0, total: 0 },
  walletBalance = 0,
  userName = 'Пользователь',
  familyName = 'Семья',
  userRole = 'ребенок'
}) {
  return (
    <motion.div
      className="bg-secondary-bg p-4 border-t border-accent-gray"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
    >
      <div className="grid grid-cols-2 gap-4">
        {/* Левая колонка - прогресс задач */}
        <motion.div
          className="card p-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.3 }}
        >
          <div className="flex items-center space-x-2 mb-3">
            <FaCheckCircle className="text-success-green" />
            <h3 className="text-body text-sm font-semibold text-text-black">
              Задачи сегодня
            </h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-heading text-2xl font-bold text-text-black">
              {todayTasks.completed} / {todayTasks.total}
            </span>
            <motion.div
              className="text-2xl"
              animate={{
                rotate: todayTasks.completed > 0 ? [0, 10, -10, 0] : 0,
                scale: todayTasks.completed > 0 ? [1, 1.1, 1] : 1
              }}
              transition={{ duration: 0.5 }}
            >
              {todayTasks.completed === todayTasks.total && todayTasks.total > 0 ? '🎉' : '📋'}
            </motion.div>
          </div>
        </motion.div>

        {/* Правая колонка - баланс кошелька */}
        <motion.div
          className="card p-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.3 }}
        >
          <div className="flex items-center space-x-2 mb-3">
            <FaCoins className="text-yellow-600" />
            <h3 className="text-body text-sm font-semibold text-text-black">
              Кошелек
            </h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-heading text-2xl font-bold text-text-black">
              {walletBalance} ⓒ
            </span>
            <motion.div
              className="text-2xl"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
            >
              💰
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Информация о пользователе и семье */}
      <motion.div
        className="card mt-4 p-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <FaUser className="text-accent-gray-dark" />
              <p className="text-body text-sm text-accent-gray-dark">
                Привет, <span className="text-text-black font-semibold">{userName}</span>!
              </p>
            </div>
            <p className="text-body text-sm text-accent-gray-dark">
              Роль: <span className="text-text-black font-semibold">
                {userRole === 'parent' ? 'Родитель' : 'Ребенок'}
              </span>
            </p>
            <div className="flex items-center space-x-2">
              <FaUsers className="text-accent-gray-dark" />
              <p className="text-body text-sm text-accent-gray-dark">
                Семья: <span className="text-text-black font-semibold">{familyName}</span>
              </p>
            </div>
          </div>
          <motion.div
            className="text-3xl"
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
          >
            {userRole === 'parent' ? '👨‍👩‍👧‍👦' : '👦'}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
