/*
 * Файл: src/components/NotificationCenter.jsx
 * Назначение: Современный центр уведомлений с минималистичным дизайном
 *
 * Функции:
 * - Блок уведомления о регистрации нового члена семьи
 * - Карточка выполненной задачи с наградой
 * - Временная метка событий
 * - Возможность отметить уведомление как прочитанное
 * - Группировка уведомлений по типам
 * - React Icons для визуализации
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaBell, FaUserPlus, FaCheckCircle, FaCoins, FaClock } from 'react-icons/fa'

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([])

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification
      )
    )
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <motion.div
      className="bg-secondary-bg p-4 border-b border-accent-gray"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-4">
        <motion.h2
          className="text-heading text-lg font-bold text-text-black flex items-center space-x-2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <FaBell className="text-accent-gray-dark" />
          <span>Уведомления {unreadCount > 0 && `(${unreadCount})`}</span>
        </motion.h2>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto">
        <AnimatePresence>
          {notifications.map((notification, index) => (
            <motion.div
              key={notification.id}
              className={`card p-4 cursor-pointer transition-all ${
                notification.isRead
                  ? 'bg-secondary-bg border-accent-gray'
                  : 'bg-green-50 border-success-green shadow-md'
              }`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
              onClick={() => markAsRead(notification.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start space-x-3">
                <motion.div
                  className={`p-2 rounded-card ${
                    notification.isRead ? 'bg-accent-gray' : 'bg-success-green'
                  }`}
                  animate={notification.isRead ? {} : {
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 2, repeat: notification.isRead ? 0 : Infinity, repeatType: 'reverse' }}
                >
                  {notification.type === 'new-member' && <FaUserPlus className="text-sm text-white" />}
                  {notification.type === 'task-completed' && <FaCheckCircle className="text-sm text-white" />}
                  {notification.type === 'reward' && <FaCoins className="text-sm text-white" />}
                </motion.div>

                <div className="flex-1">
                  <h3 className="text-body text-sm font-semibold text-text-black mb-1">
                    {notification.title}
                  </h3>
                  <p className="text-body text-sm text-accent-gray-dark mb-2 leading-relaxed">
                    {notification.message}
                  </p>
                  {notification.reward && (
                    <div className="flex items-center space-x-1">
                      <FaCoins className="text-yellow-600 text-sm" />
                      <span className="text-body text-sm font-medium text-yellow-800">
                        +{notification.reward} ⓒ
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="flex items-center space-x-1 text-body text-xs text-accent-gray-dark mb-1">
                    <FaClock className="text-xs" />
                    <span>{notification.time}</span>
                  </div>
                  {!notification.isRead && (
                    <motion.div
                      className="w-3 h-3 bg-success-green rounded-full mx-auto"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {notifications.length === 0 && (
        <motion.div
          className="text-center py-8 text-accent-gray-dark"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.3 }}
        >
          <div className="text-4xl mb-2">📭</div>
          <p className="text-body text-sm">
            Уведомлений нет
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
