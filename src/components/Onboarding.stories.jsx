/* Файл: src/components/Onboarding.stories.jsx */
/* Назначение: Stories для компонента Onboarding */
/* Демонстрирует процесс первичной настройки приложения */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaUser, FaChild, FaRocket, FaCheck } from 'react-icons/fa'

// Компонент для демонстрации онбординга
const OnboardingFlow = ({ currentStep, showWelcome, showFamilySetup, showComplete }) => {
  const [selectedRole, setSelectedRole] = useState('')

  const steps = [
    {
      title: 'Добро пожаловать!',
      description: 'Family Task Manager поможет вам организовать семейные дела и мотивировать детей.',
      icon: <FaRocket className="text-4xl text-minecraft-green" />
    },
    {
      title: 'Выберите свою роль',
      description: 'Расскажите, кто вы в семье, чтобы мы могли настроить приложение под вас.',
      icon: <FaUser className="text-4xl text-blue-500" />
    },
    {
      title: 'Создайте семью',
      description: 'Если вы родитель, создайте семью. Если ребенок - присоединитесь к существующей.',
      icon: <FaChild className="text-4xl text-purple-500" />
    },
    {
      title: 'Готово!',
      description: 'Теперь вы можете начать использовать приложение. Приятного использования!',
      icon: <FaCheck className="text-4xl text-green-500" />
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-minecraft-green to-blue-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Progress Bar */}
        <div className="bg-gray-100 px-6 py-4">
          <div className="flex justify-between mb-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-8 h-2 rounded-full ${
                  index <= currentStep ? 'bg-minecraft-green' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 text-center">
            Шаг {currentStep + 1} из {steps.length}
          </p>
        </div>

        {/* Content */}
        <div className="px-8 py-12 text-center">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              {steps[currentStep].icon}
            </div>

            <h2 className="text-2xl font-pixel text-gray-900 mb-4">
              {steps[currentStep].title}
            </h2>

            <p className="text-gray-600 mb-8 leading-relaxed">
              {steps[currentStep].description}
            </p>

            {/* Step-specific content */}
            {currentStep === 1 && (
              <div className="space-y-4 mb-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedRole('parent')}
                  className={`w-full p-4 rounded-xl border-2 transition-all ${
                    selectedRole === 'parent'
                      ? 'border-minecraft-green bg-minecraft-green/10'
                      : 'border-gray-200 hover:border-minecraft-green'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-3">
                    <FaUser className="text-xl" />
                    <span className="font-medium">Я родитель</span>
                  </div>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedRole('child')}
                  className={`w-full p-4 rounded-xl border-2 transition-all ${
                    selectedRole === 'child'
                      ? 'border-minecraft-green bg-minecraft-green/10'
                      : 'border-gray-200 hover:border-minecraft-green'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-3">
                    <FaChild className="text-xl" />
                    <span className="font-medium">Я ребенок</span>
                  </div>
                </motion.button>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                disabled={currentStep === 0}
                className={`px-6 py-2 rounded-lg transition-colors ${
                  currentStep === 0
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Назад
              </button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                {currentStep === steps.length - 1 ? 'Начать!' : 'Далее'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

export default {
  title: 'Components/Onboarding',
  component: OnboardingFlow,
  parameters: {
    docs: {
      description: {
        component: 'Процесс первичной настройки приложения для новых пользователей.'
      }
    }
  },
  argTypes: {
    currentStep: {
      control: { type: 'select', options: [0, 1, 2, 3] },
      description: 'Текущий шаг онбординга'
    },
    showWelcome: {
      control: 'boolean',
      description: 'Показывать приветственный экран'
    },
    showFamilySetup: {
      control: 'boolean',
      description: 'Показывать настройку семьи'
    },
    showComplete: {
      control: 'boolean',
      description: 'Показывать завершающий экран'
    }
  }
}

// Первый шаг - приветствие
export const WelcomeStep = {
  args: {
    currentStep: 0,
    showWelcome: true,
    showFamilySetup: false,
    showComplete: false
  },
  render: (args) => <OnboardingFlow {...args} />
}

// Второй шаг - выбор роли
export const RoleSelectionStep = {
  args: {
    currentStep: 1,
    showWelcome: false,
    showFamilySetup: false,
    showComplete: false
  },
  render: (args) => <OnboardingFlow {...args} />
}

// Третий шаг - настройка семьи
export const FamilySetupStep = {
  args: {
    currentStep: 2,
    showWelcome: false,
    showFamilySetup: true,
    showComplete: false
  },
  render: (args) => <OnboardingFlow {...args} />
}

// Последний шаг - завершение
export const CompletionStep = {
  args: {
    currentStep: 3,
    showWelcome: false,
    showFamilySetup: false,
    showComplete: true
  },
  render: (args) => <OnboardingFlow {...args} />
}

// Полный процесс онбординга
const FullOnboardingDemo = () => {
  const [currentStep, setCurrentStep] = useState(0)

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-minecraft-green to-blue-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Progress Bar */}
        <div className="bg-gray-100 px-6 py-4">
          <div className="flex justify-between mb-2">
            {[0, 1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-8 h-2 rounded-full ${
                  step <= currentStep ? 'bg-minecraft-green' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600 text-center">
            Шаг {currentStep + 1} из 4
          </p>
        </div>

        {/* Content */}
        <div className="px-8 py-12 text-center">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              {currentStep === 0 && <FaRocket className="text-4xl text-minecraft-green mx-auto" />}
              {currentStep === 1 && <FaUser className="text-4xl text-blue-500 mx-auto" />}
              {currentStep === 2 && <FaChild className="text-4xl text-purple-500 mx-auto" />}
              {currentStep === 3 && <FaCheck className="text-4xl text-green-500 mx-auto" />}
            </div>

            <h2 className="text-2xl font-pixel text-gray-900 mb-4">
              {currentStep === 0 && 'Добро пожаловать!'}
              {currentStep === 1 && 'Выберите свою роль'}
              {currentStep === 2 && 'Создайте семью'}
              {currentStep === 3 && 'Готово!'}
            </h2>

            <p className="text-gray-600 mb-8 leading-relaxed">
              {currentStep === 0 && 'Family Task Manager поможет вам организовать семейные дела и мотивировать детей.'}
              {currentStep === 1 && 'Расскажите, кто вы в семье, чтобы мы могли настроить приложение под вас.'}
              {currentStep === 2 && 'Если вы родитель, создайте семью. Если ребенок - присоединитесь к существующей.'}
              {currentStep === 3 && 'Теперь вы можете начать использовать приложение. Приятного использования!'}
            </p>

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className={`px-6 py-2 rounded-lg transition-colors ${
                  currentStep === 0
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Назад
              </button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={nextStep}
                className="px-8 py-3 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                {currentStep === 3 ? 'Начать!' : 'Далее'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

export const FullFlow = {
  render: () => <FullOnboardingDemo />
}
