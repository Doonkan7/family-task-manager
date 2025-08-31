/* jshint esversion: 9 */
/* jshint ignore: start */
import { motion } from 'framer-motion'
import { FaGamepad } from 'react-icons/fa'

export default function AuthHeader({ title, subtitle = 'семейные задачи' }) {
  return (
    <div className="text-center mb-8">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="mb-4"
      >
        <div className="text-4xl mb-2 text-success-green">
          <FaGamepad />
        </div>
        <h1 className="text-heading text-2xl font-bold text-text-black mb-2">
          Family Task
        </h1>
        <p className="text-body text-sm text-accent-gray-dark">
          {subtitle}
        </p>
      </motion.div>

      {title && (
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-heading text-xl font-bold text-text-black"
        >
          {title}
        </motion.h2>
      )}
    </div>
  )
}
