/* jshint esversion: 9 */
/* jshint ignore: start */
import { motion } from 'framer-motion'
import { FaUserFriends, FaChild, FaCheck } from 'react-icons/fa'

export default function RoleSelector({ value, onChange }) {
  return (
    <div>
      <label className="block text-body font-semibold text-text-black mb-4 text-center">
        ВЫБЕРИТЕ СВОЮ РОЛЬ В СЕМЬЕ
      </label>
      <div className="space-y-4 mb-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`p-4 border-2 rounded-card cursor-pointer transition-all duration-200 ${
            value === 'parent'
              ? 'border-success-green bg-green-50 shadow-md'
              : 'border-accent-gray bg-secondary-bg hover:border-success-green hover:bg-green-25'
          }`}
          onClick={() => onChange('parent')}
          role="radio"
          aria-checked={value === 'parent'}
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onChange('parent')}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <FaUserFriends className={`text-xl ${value === 'parent' ? 'text-success-green' : 'text-accent-gray-dark'}`} />
              <span className={`text-body font-semibold ${value === 'parent' ? 'text-success-green' : 'text-text-black'}`}>
                Я РОДИТЕЛЬ
              </span>
            </div>
            {value === 'parent' && (
              <div className="w-5 h-5 bg-success-green rounded-full flex items-center justify-center">
                <FaCheck className="text-white text-xs" />
              </div>
            )}
          </div>
          <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
            Создавайте задачи, управляйте наградами
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`p-4 border-2 rounded-card cursor-pointer transition-all duration-200 ${
            value === 'child'
              ? 'border-success-green bg-green-50 shadow-md'
              : 'border-accent-gray bg-secondary-bg hover:border-success-green hover:bg-green-25'
          }`}
          onClick={() => onChange('child')}
          role="radio"
          aria-checked={value === 'child'}
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onChange('child')}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <FaChild className={`text-xl ${value === 'child' ? 'text-success-green' : 'text-accent-gray-dark'}`} />
              <span className={`text-body font-semibold ${value === 'child' ? 'text-success-green' : 'text-text-black'}`}>
                Я РЕБЕНОК
              </span>
            </div>
            {value === 'child' && (
              <div className="w-5 h-5 bg-success-green rounded-full flex items-center justify-center">
                <FaCheck className="text-white text-xs" />
              </div>
            )}
          </div>
          <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
            Выполняйте задачи, получайте награды
          </p>
        </motion.div>
      </div>
    </div>
  )
}
