/*
 * Файл: src/components/Onboarding.jsx
 * Назначение: Современные onboarding экраны с превью основных функций
 *
 * Функции:
 * - Приветственный экран
 * - Выбор роли (родитель/ребенок)
 * - Превью системы задач
 * - Превью профиля семьи
 * - Красивые анимации и дизайн
 * - Минималистичный дизайн с React Icons
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaUsers,
  FaTheaterMasks,
  FaClipboardList,
  FaUser,
  FaCheckCircle,
  FaArrowRight,
  FaArrowLeft,
  FaHome,
  FaChild,
  FaTasks,
  FaUserFriends
} from 'react-icons/fa'

// Новые общие компоненты для аутентификации
import InputField from './auth/InputField'
import PasswordField from './auth/PasswordField'
import RoleSelector from './auth/RoleSelector'
import SubmitButton from './auth/SubmitButton'
import Chip from './Chip'

export default function Onboarding({ onRoleSelected }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedRole, setSelectedRole] = useState('parent')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const steps = [
    {
      id: 'welcome',
      title: 'Добро пожаловать в Family Task Manager!',
      subtitle: 'Организуйте семейные дела и награды',
      description: 'Создавайте задачи, отслеживайте прогресс и мотивируйте детей выполнять обязанности.',
      icon: FaUsers,
      color: 'from-success-green to-green-500'
    },
    {
      id: 'role-selection',
      title: 'Кто вы?',
      subtitle: 'Выберите свою роль в семье',
      description: 'Это поможет настроить приложение под ваши нужды.',
      icon: FaTheaterMasks,
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 'tasks-preview',
      title: 'Управление задачами',
      subtitle: 'Организуйте семейные обязанности',
      description: 'Создавайте задачи, устанавливайте награды и отслеживайте выполнение.',
      icon: FaClipboardList,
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
      icon: FaUser,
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
      icon: FaUserFriends,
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
      icon: FaChild,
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
    <div className="min-h-screen bg-primary-bg flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="bg-secondary-bg rounded-card shadow-xl max-w-md w-full overflow-hidden"
        >
          {/* Header */}
          <motion.div
            className={`bg-gradient-to-r ${currentStepData.color} text-white p-8 text-center relative overflow-hidden`}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <motion.div
              className="text-5xl mb-4"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
            >
              <currentStepData.icon className="text-white mx-auto" />
            </motion.div>

            <motion.h1
              className="text-heading text-xl font-bold mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {currentStepData.title}
            </motion.h1>

            <motion.p
              className="text-body text-sm opacity-90"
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
                <p className="text-body text-accent-gray-dark mb-8 leading-relaxed text-sm px-4">
                  {currentStepData.description}
                </p>

                <motion.button
                  onClick={handleNext}
                  className="btn btn-success flex items-center justify-center space-x-2 w-full max-w-xs mx-auto"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaArrowRight className="text-sm" />
                  <span>Начать приключение</span>
                </motion.button>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-body text-accent-gray-dark text-center mb-6 text-sm px-4">
                  {currentStepData.description}
                </p>

                {/* Выбор роли с общим компонентом */}
                <div className="mb-8">
                  <RoleSelector
                    value={selectedRole || ''}
                    onChange={(val) => setSelectedRole(val)}
                  />
                </div>

                {/* Форма регистрации с общими полями */}
                <div className="space-y-4 mb-6">
                  <InputField
                    id="onb-email"
                    label="EMAIL"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    icon="✉️"
                  />

                  <PasswordField
                    id="onb-password"
                    label="ПАРОЛЬ"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    showStrength
                  />
                </div>

                <SubmitButton onClick={() => handleRoleSelect(selectedRole)} disabled={!selectedRole}>
                  {selectedRole ? 'Создать аккаунт' : 'Выберите роль'}
                </SubmitButton>

                {/* Chips навигации */}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Chip
                    isActive={currentStep === 0}
                    onClick={() => setCurrentStep(0)}
                    icon={<FaHome className="text-sm" />}
                  >
                    Приветствие
                  </Chip>
                  <Chip
                    isActive={currentStep === 1}
                    onClick={() => setCurrentStep(1)}
                    icon={<FaTheaterMasks className="text-sm" />}
                  >
                    Роль
                  </Chip>
                  <Chip
                    isActive={currentStep === 2}
                    onClick={() => setCurrentStep(2)}
                    icon={<FaTasks className="text-sm" />}
                  >
                    Задачи
                  </Chip>
                  <Chip
                    isActive={currentStep === 3}
                    onClick={() => setCurrentStep(3)}
                    icon={<FaUser className="text-sm" />}
                  >
                    Профиль
                  </Chip>
                </div>
              </motion.div>
            )}

            {(currentStep === 2 || currentStep === 3) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-center"
              >
                <p className="text-body text-accent-gray-dark mb-6 leading-relaxed text-sm px-4">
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
                      className="flex items-center p-3 bg-secondary-bg rounded-card border border-accent-gray"
                    >
                      <FaCheckCircle className="text-success-green mr-3 text-sm" />
                      <span className="text-body text-sm text-text-black">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="flex space-x-4">
                  <motion.button
                    onClick={handlePrev}
                    className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FaArrowLeft className="text-sm" />
                    <span>Назад</span>
                  </motion.button>
                  <motion.button
                    onClick={currentStep === steps.length - 1 ? () => handleRoleSelect(selectedRole) : handleNext}
                    className="flex-1 btn btn-success flex items-center justify-center space-x-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>{currentStep === steps.length - 1 ? 'Завершить' : 'Далее'}</span>
                    {currentStep !== steps.length - 1 && <FaArrowRight className="text-sm" />}
                  </motion.button>
                </div>

                <button
                  onClick={handleSkip}
                  className="mt-4 text-body text-sm text-accent-gray-dark hover:text-text-black transition-colors underline"
                >
                  Пропустить ознакомление
                </button>
              </motion.div>
            )}
          </div>

          {/* Progress indicators */}
          <div className="px-6 pb-6 flex justify-center space-x-3">
            {steps.map((_, index) => (
              <motion.div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index === currentStep ? 'bg-success-green' : 'bg-accent-gray'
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
