/*
 * Файл: src/components/MessageInput.jsx
 * Назначение: Современный компонент ввода сообщений с минималистичным дизайном
 *
 * Функции:
 * - Область "Напишите что-нибудь" в виде интерактивного поля ввода
 * - Минималистичный дизайн с новыми шрифтами и цветами
 * - Возможность быстрой отправки сообщений
 * - Анимации при фокусе и вводе
 * - React Icons для кнопок
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaPaperPlane } from 'react-icons/fa'

export default function MessageInput({ onSendMessage, placeholder = "Напишите что-нибудь..." }) {
  const [message, setMessage] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (message.trim() && onSendMessage) {
      onSendMessage(message.trim())
      setMessage('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e)
    }
  }

  return (
    <motion.div
      className="bg-secondary-bg p-4 border-b border-accent-gray"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.7, duration: 0.3 }}
      >
        <div className="relative">
          <motion.textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className="w-full p-3 border border-accent-gray bg-secondary-bg text-text-black text-body resize-none rounded-card focus:outline-none focus:ring-2 focus:ring-success-green focus:border-success-green transition-all duration-200"
            style={{
              minHeight: '60px',
              maxHeight: '120px'
            }}
            animate={isFocused ? {
              boxShadow: '0 0 0 3px rgba(0, 200, 83, 0.1)',
              scale: 1.01
            } : {}}
            transition={{ duration: 0.2 }}
          />

          <motion.button
            type="submit"
            disabled={!message.trim()}
            className={`absolute bottom-3 right-3 p-2 rounded-card transition-all duration-200 ${
              message.trim()
                ? 'btn btn-success'
                : 'bg-accent-gray text-accent-gray-dark cursor-not-allowed'
            }`}
            whileHover={message.trim() ? { scale: 1.05 } : {}}
            whileTap={message.trim() ? { scale: 0.95 } : {}}
            transition={{ duration: 0.1 }}
          >
            <FaPaperPlane className="text-sm" />
          </motion.button>
        </div>
      </motion.form>
    </motion.div>
  )
}
