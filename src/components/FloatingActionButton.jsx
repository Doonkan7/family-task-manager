/* Файл: src/components/FloatingActionButton.jsx */
/* Назначение: Плавающая кнопка добавления в правом нижнем углу */
/* jshint esversion: 9 */
/* jshint ignore: start */

import { motion } from 'framer-motion'
import { FaPlus } from 'react-icons/fa'

function FloatingActionButton({ onClick }) {
  return (
    <motion.button
      className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center text-xl font-bold transition-colors z-50"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: 0.5
      }}
      onClick={onClick}
    >
      <FaPlus size={20} />
    </motion.button>
  )
}

export default FloatingActionButton
