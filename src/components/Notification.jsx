/* Файл: src/components/Notification.jsx */
/* Назначение: Компонент для отображения уведомлений в приложении */

import { motion, AnimatePresence } from 'framer-motion'
import { useNotification } from '../contexts/NotificationContext'
import { FaCheck, FaExclamationTriangle, FaInfo, FaTimes } from 'react-icons/fa'

const Notification = () => {
  const { notifications, removeNotification } = useNotification()

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <FaCheck className="text-green-500" />
      case 'error':
        return <FaExclamationTriangle className="text-red-500" />
      case 'warning':
        return <FaExclamationTriangle className="text-yellow-500" />
      default:
        return <FaInfo className="text-blue-500" />
    }
  }

  const getBgColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-200'
      case 'error':
        return 'bg-red-100 border-red-200'
      case 'warning':
        return 'bg-yellow-100 border-yellow-200'
      default:
        return 'bg-blue-100 border-blue-200'
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 300, scale: 0.3 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.3 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className={`max-w-sm p-4 rounded-lg shadow-lg border ${getBgColor(notification.type)}`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {notification.message}
                </p>
              </div>
              <div className="flex-shrink-0">
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FaTimes size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default Notification
