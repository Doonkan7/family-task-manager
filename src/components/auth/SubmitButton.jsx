/* jshint esversion: 9 */
/* jshint ignore: start */
import { motion } from 'framer-motion'

export default function SubmitButton({ children, loading, disabled, className = '', ...rest }) {
  const isDisabled = disabled || loading
  return (
    <motion.button
      type="submit"
      disabled={isDisabled}
      whileHover={!isDisabled ? { scale: 1.02 } : {}}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      className={`w-full py-4 px-6 btn btn-success text-body font-semibold text-center transition-all duration-200 ${
        isDisabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <div className="flex items-center justify-center space-x-3">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          <span>Загрузка...</span>
        </div>
      ) : (
        children
      )}
    </motion.button>
  )
}
