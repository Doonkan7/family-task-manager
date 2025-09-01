/* Файл: src/components/SidebarNavigation.jsx */
/* Назначение: Боковая панель навигации с меню и проектами */
/* jshint esversion: 9 */
/* jshint ignore: start */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaComments, FaTrophy, FaHeart, FaTasks, FaFolder, FaExclamationTriangle, FaCheckCircle, FaChevronDown, FaChevronRight, FaHome, FaShoppingCart, FaUsers, FaDumbbell, FaBook } from 'react-icons/fa'

function SidebarNavigation() {
  const [activeSection, setActiveSection] = useState('today')
  const [projectsExpanded, setProjectsExpanded] = useState(false)

  // Структура меню
  const menuItems = [
    {
      id: 'chat',
      label: 'Чат',
      icon: <FaComments className="text-gray-600" />,
      activeIcon: <FaComments className="text-blue-600" />
    },
    {
      id: 'achievements',
      label: 'Достижения',
      icon: <FaTrophy className="text-gray-600" />,
      activeIcon: <FaTrophy className="text-blue-600" />
    },
    {
      id: 'thanks',
      label: 'Благодарности',
      icon: <FaHeart className="text-gray-600" />,
      activeIcon: <FaHeart className="text-blue-600" />
    },
    {
      id: 'all-tasks',
      label: 'Все задачи',
      icon: <FaTasks className="text-gray-600" />,
      activeIcon: <FaTasks className="text-blue-600" />
    }
  ]

  // Проекты с подразделами
  const projects = [
    { id: 'home', label: 'Дом', icon: <FaHome className="text-gray-500" />, color: '#FF6B6B' },
    { id: 'shopping', label: 'Покупки', icon: <FaShoppingCart className="text-gray-500" />, color: '#4ECDC4' },
    { id: 'family', label: 'Семья', icon: <FaUsers className="text-gray-500" />, color: '#45B7D1' },
    { id: 'sport', label: 'Спорт', icon: <FaDumbbell className="text-gray-500" />, color: '#96CEB4' },
    { id: 'study', label: 'Учёба', icon: <FaBook className="text-gray-500" />, color: '#FFEAA7' }
  ]

  const quickActions = [
    {
      id: 'urgent',
      label: 'Срочное',
      icon: <FaExclamationTriangle className="text-orange-500" />
    },
    {
      id: 'completed',
      label: 'Выполненные',
      icon: <FaCheckCircle className="text-green-500" />
    }
  ]

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      {/* Логотип */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-pixel text-gray-900">Family Task</h1>
      </div>

      {/* Основное меню */}
      <div className="flex-1 p-4">
        <nav className="space-y-2">
          {menuItems.map(item => (
            <motion.button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === item.id
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-500'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {activeSection === item.id ? item.activeIcon : item.icon}
              <span className="font-medium">{item.label}</span>
            </motion.button>
          ))}

          {/* Раздел проектов */}
          <div className="pt-4">
            <button
              onClick={() => setProjectsExpanded(!projectsExpanded)}
              className="w-full flex items-center justify-between px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FaFolder className="text-gray-600" />
                <span className="font-medium">Проекты</span>
              </div>
              {projectsExpanded ? <FaChevronDown /> : <FaChevronRight />}
            </button>

            <AnimatePresence>
              {projectsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="ml-6 mt-2 space-y-1"
                >
                  {projects.map(project => (
                    <motion.button
                      key={project.id}
                      onClick={() => setActiveSection(`project-${project.id}`)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        activeSection === `project-${project.id}`
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      whileHover={{ scale: 1.01 }}
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      ></div>
                      <span className="text-sm">{project.label}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Быстрые действия */}
          <div className="pt-4 border-t border-gray-200">
            {quickActions.map(action => (
              <motion.button
                key={action.id}
                onClick={() => setActiveSection(action.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  activeSection === action.id
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-500'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {action.icon}
                <span className="font-medium">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </nav>
      </div>

      {/* Нижняя часть с профилем */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">М</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Мама</p>
            <p className="text-xs text-gray-500">Родитель</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SidebarNavigation
