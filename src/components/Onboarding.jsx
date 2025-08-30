/*
 * Файл: src/components/Onboarding.jsx
 * Назначение: Расширенные onboarding экраны с превью основных функций
 *
 * Функции:
 * - Приветственный экран
 * - Выбор роли (родитель/ребенок)
 * - Превью системы задач
 * - Превью профиля семьи
 * - Красивые анимации и дизайн
 *
 * Зависимости:
 * - react для состояния
 * - framer-motion для анимаций
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Onboarding({ onRoleSelected }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedRole, setSelectedRole] = useState(null)

  const steps = [
    {
      id: 'welcome',
      title: 'Добро пожаловать в Family Task Manager!',
      subtitle: 'Организуйте семейные дела и награды',
      description: 'Создавайте задачи, отслеживайте прогресс и мотивируйте детей выполнять обязанности.',
      icon: '👨‍👩‍👧‍👦',
      color: 'from-minecraft-green to-green-500'
    },
    {
      id: 'role-selection',
      title: 'Кто вы?',
      subtitle: 'Выберите свою роль в семье',
      description: 'Это поможет настроить приложение под ваши нужды.',
      icon: '🎭',
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 'tasks-preview',
      title: 'Управление задачами',
      subtitle: 'Организуйте семейные обязанности',
      description: 'Создавайте задачи, устанавливайте награды и отслеживайте выполнение.',
      icon: '📋',
      color: 'from-purple-500 to-pink-600',
      features: [
        'Создание персональных задач',
        'Назначение сроков выполнения',
        'Отслеживание прогресса',
        'Система наград и мотивации'
      ]
    },
    {
      id: 'profile-preview',
      title: 'Профиль семьи',
      subtitle: 'Управляйте членами семьи',
      description: 'Приглашайте новых членов, управляйте настройками и просматривайте достижения.',
      icon: '👤',
      color: 'from-green-500 to-teal-600',
      features: [
        'Приглашение членов семьи',
        'Управление семейными настройками',
        'Просмотр достижений',
        'QR-коды для быстрого доступа'
      ]
    }
  ]

  const roles = [
    {
      id: 'parent',
      title: 'Я — родитель',
      icon: '👨‍👩‍👧',
      description: 'Создавайте задачи, управляйте семьей, распределяйте награды',
      features: [
        'Создание и управление задачами',
        'Распределение наград',
        'Отслеживание прогресса детей',
        'Управление членами семьи'
      ],
      color: 'from-blue-500 to-blue-700',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'child',
      title: 'Я — ребенок',
      icon: '👦',
      description: 'Выполняйте задачи, получайте награды, развивайтесь',
      features: [
        'Просмотр и выполнение задач',
        'Получение наград',
        'Отслеживание прогресса',
        'Просмотр достижений'
      ],
      color: 'from-purple-500 to-purple-700',
      bgColor: 'bg-purple-50'
    }
  ]

  const handleRoleSelect = async (role) => {
    setSelectedRole(role)

    // Сохраняем выбранную роль в localStorage
    localStorage.setItem('selectedRole', role)

    // Вызываем callback
    if (onRoleSelected) {
      onRoleSelected(role)
    }
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    if (onRoleSelected) {
      onRoleSelected(null)
    }
  }

  const currentStepData = steps[currentStep]

  return (
    <div className="min-h-screen bg-gradient-to-br from-minecraft-green via-green-400 to-blue-500 flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        >
          {/* Header */}
          <motion.div
            className={`bg-gradient-to-r ${currentStepData.color} text-white p-8 text-center relative overflow-hidden`}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            {/* Animated background elements */}
            <motion.div
              className="absolute top-0 left-0 w-full h-full opacity-10"
              animate={{
                backgroundPosition: ['0% 0%', '100% 100%'],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
              style={{
                backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />

            <motion.div
              className="text-6xl mb-4"
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
            >
              {currentStepData.icon}
            </motion.div>

            <motion.h1
              className="text-2xl font-bold mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {currentStepData.title}
            </motion.h1>

            <motion.p
              className="text-lg opacity-90"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {currentStepData.subtitle}
            </motion.p>
          </motion.div>

          {/* Content */}
          <div className="p-6">
            {currentStep === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center"
              >
                <p className="text-gray-600 mb-8 leading-relaxed">
                  {currentStepData.description}
                </p>

                <motion.button
                  onClick={handleNext}
                  className="bg-minecraft-green text-white px-8 py-3 rounded-full font-semibold text-lg hover:bg-green-600 transition-colors shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Начать 🚀
                </motion.button>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-gray-600 text-center mb-6">
                  {currentStepData.description}
                </p>

                <div className="space-y-4">
                  {roles.map((role, index) => (
                    <motion.div
                      key={role.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedRole === role.id
                          ? 'border-minecraft-green bg-green-50 shadow-lg'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                      onClick={() => setSelectedRole(role.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-start space-x-4">
                        <motion.div
                          className={`text-3xl p-3 rounded-full bg-gradient-to-r ${role.color} text-white shadow-lg`}
                          animate={selectedRole === role.id ? {
                            rotate: [0, 10, -10, 0],
                            scale: [1, 1.1, 1]
                          } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          {role.icon}
                        </motion.div>

                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-1">
                            {role.title}
                          </h3>
                          <p className="text-gray-600 text-sm mb-3">
                            {role.description}
                          </p>

                          <AnimatePresence>
                            {selectedRole === role.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-1"
                              >
                                {role.features.map((feature, idx) => (
                                  <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="flex items-center text-sm text-gray-600"
                                  >
                                    <span className="text-green-500 mr-2">✓</span>
                                    {feature}
                                  </motion.div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {selectedRole === role.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-green-500 text-2xl"
                          >
                            ✓
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  onClick={() => handleRoleSelect(selectedRole)}
                  disabled={!selectedRole}
                  className={`w-full mt-6 py-3 px-6 rounded-full font-semibold text-lg transition-all ${
                    selectedRole
                      ? 'bg-minecraft-green text-white hover:bg-green-600 shadow-lg hover:shadow-xl'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                  whileHover={selectedRole ? { scale: 1.02 } : {}}
                  whileTap={selectedRole ? { scale: 0.98 } : {}}
                >
                  {selectedRole ? 'Продолжить' : 'Выберите роль'}
                </motion.button>
              </motion.div>
            )}

            {(currentStep === 2 || currentStep === 3) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-center"
              >
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {currentStepData.description}
                </p>

                {/* Features preview */}
                <div className="space-y-3 mb-8">
                  {currentStepData.features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-center p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="text-minecraft-green mr-3">✨</span>
                      <span className="text-gray-700">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handlePrev}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    ← Назад
                  </button>
                  <button
                    onClick={handleNext}
                    className="flex-1 px-4 py-2 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    {currentStep === steps.length - 1 ? 'Завершить' : 'Далее'} →
                  </button>
                </div>

                <button
                  onClick={handleSkip}
                  className="mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Пропустить ознакомление
                </button>
              </motion.div>
            )}
          </div>

          {/* Progress indicators */}
          <div className="px-6 pb-4 flex justify-center space-x-2">
            {steps.map((_, index) => (
              <motion.div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index === currentStep ? 'bg-minecraft-green' : 'bg-gray-300'
                }`}
                animate={index === currentStep ? {
                  scale: [1, 1.2, 1],
                } : {}}
                transition={{
                  duration: 1,
                  repeat: index === currentStep ? Infinity : 0,
                  repeatType: 'reverse'
                }}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
