/* Файл: src/components/Login.stories.jsx */
/* Назначение: Stories для компонента Login */
/* Демонстрирует различные состояния формы входа и регистрации */

import { useState } from 'react'
import { motion } from 'framer-motion'

// Mock компоненты для демонстрации
const MockInputField = ({ label, type, placeholder, error, icon, disabled }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <div className="relative">
      <input
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
          error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-minecraft-green'
        } ${disabled ? 'bg-gray-100' : ''}`}
      />
      {icon && <span className="absolute right-3 top-3">{icon}</span>}
    </div>
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
)

const MockPasswordField = ({ disabled }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      ПАРОЛЬ *
    </label>
    <div className="relative">
      <input
        type="password"
        placeholder="••••••••"
        disabled={disabled}
        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
          disabled ? 'bg-gray-100 border-gray-300' : 'border-gray-300 focus:ring-minecraft-green'
        }`}
      />
      <button className="absolute right-3 top-3 text-gray-400">
        👁️
      </button>
    </div>
  </div>
)

const MockSubmitButton = ({ loading, children }) => (
  <button
    disabled={loading}
    className={`w-full py-2 px-4 rounded-md transition-colors ${
      loading
        ? 'bg-gray-400 text-gray-700'
        : 'bg-minecraft-green text-white hover:bg-green-600'
    }`}
  >
    {loading ? (
      <div className="flex items-center justify-center">
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
        Загрузка...
      </div>
    ) : (
      children
    )}
  </button>
)

// Упрощенная версия компонента Login для Stories
const LoginForm = ({ isLogin, showError, showLoading, emailError }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('parent')

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md mx-4"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
            {isLogin ? 'Вход' : 'Регистрация'}
          </h1>
          <p className="text-gray-600">
            {isLogin ? 'Добро пожаловать обратно!' : 'Создайте аккаунт для семьи'}
          </p>
        </div>

        {/* Error Message */}
        {showError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-50 border border-red-600 text-red-600 rounded-lg"
          >
            Ошибка: Неверные учетные данные
          </motion.div>
        )}

        <form className="space-y-4">
          <MockInputField
            label="EMAIL"
            type="email"
            placeholder="example@email.com"
            error={emailError ? 'Email уже зарегистрирован' : ''}
            icon="✉️"
            disabled={showLoading}
          />

          <MockPasswordField disabled={showLoading} />

          {!isLogin && (
            <>
              <MockInputField
                label="ТЕЛЕФОН (ОПЦИОНАЛЬНО)"
                type="tel"
                placeholder="+7 (999) 123-45-67"
                icon="📱"
                disabled={showLoading}
              />

              {/* Role Selection */}
              <div className="space-y-3">
                <label className="block font-medium text-gray-900 text-center mb-4">
                  ВЫБЕРИТЕ СВОЮ РОЛЬ В СЕМЬЕ
                </label>

                <div className="grid grid-cols-1 gap-3">
                  <motion.div
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      role === 'parent'
                        ? 'border-minecraft-green bg-minecraft-green/50 shadow-md'
                        : 'border-gray-300 bg-gray-50 hover:border-minecraft-green hover:bg-minecraft-green/25'
                    }`}
                    onClick={() => setRole('parent')}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">👨</span>
                        <span className={`font-semibold ${role === 'parent' ? 'text-minecraft-green' : 'text-gray-900'}`}>
                          Я РОДИТЕЛЬ
                        </span>
                      </div>
                      {role === 'parent' && (
                        <div className="w-5 h-5 bg-minecraft-green rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Создавайте задачи, управляйте наградами
                    </p>
                  </motion.div>

                  <motion.div
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      role === 'child'
                        ? 'border-minecraft-green bg-minecraft-green/50 shadow-md'
                        : 'border-gray-300 bg-gray-50 hover:border-minecraft-green hover:bg-minecraft-green/25'
                    }`}
                    onClick={() => setRole('child')}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">👦</span>
                        <span className={`font-semibold ${role === 'child' ? 'text-minecraft-green' : 'text-gray-900'}`}>
                          Я РЕБЕНОК
                        </span>
                      </div>
                      {role === 'child' && (
                        <div className="w-5 h-5 bg-minecraft-green rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Выполняйте задачи, получайте награды
                    </p>
                  </motion.div>
                </div>
              </div>
            </>
          )}

          <MockSubmitButton loading={showLoading}>
            <div className="flex items-center justify-center space-x-2">
              {isLogin ? (
                <>
                  <span>🔐</span>
                  <span>ВОЙТИ</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>НАЧАТЬ ПРИКЛЮЧЕНИЕ</span>
                </>
              )}
            </div>
          </MockSubmitButton>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <button className="text-minecraft-green hover:underline">
            {isLogin ? 'Забыли пароль?' : 'Уже есть аккаунт?'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default {
  title: 'Components/Login',
  component: LoginForm,
  parameters: {
    docs: {
      description: {
        component: 'Форма аутентификации с возможностью входа и регистрации пользователей.'
      }
    }
  },
  argTypes: {
    isLogin: {
      control: 'boolean',
      description: 'Режим формы: вход или регистрация'
    },
    showError: {
      control: 'boolean',
      description: 'Показывать сообщение об ошибке'
    },
    showLoading: {
      control: 'boolean',
      description: 'Показывать состояние загрузки'
    },
    emailError: {
      control: 'boolean',
      description: 'Показывать ошибку email'
    }
  }
}

// Форма входа по умолчанию
export const LoginDefault = {
  args: {
    isLogin: true,
    showError: false,
    showLoading: false,
    emailError: false
  },
  render: (args) => <LoginForm {...args} />
}

// Форма регистрации
export const RegisterForm = {
  args: {
    isLogin: false,
    showError: false,
    showLoading: false,
    emailError: false
  },
  render: (args) => <LoginForm {...args} />
}

// Форма входа с ошибкой
export const LoginWithError = {
  args: {
    isLogin: true,
    showError: true,
    showLoading: false,
    emailError: false
  },
  render: (args) => <LoginForm {...args} />
}

// Форма регистрации с ошибкой email
export const RegisterWithEmailError = {
  args: {
    isLogin: false,
    showError: false,
    showLoading: false,
    emailError: true
  },
  render: (args) => <LoginForm {...args} />
}

// Форма в состоянии загрузки
export const LoadingState = {
  args: {
    isLogin: true,
    showError: false,
    showLoading: true,
    emailError: false
  },
  render: (args) => <LoginForm {...args} />
}

// Форма с ребенком выбранной ролью
export const ChildRoleSelected = {
  args: {
    isLogin: false,
    showError: false,
    showLoading: false,
    emailError: false
  },
  render: (args) => {
    // В реальном компоненте роль будет управляться состоянием
    return <LoginForm {...args} />
  }
}
