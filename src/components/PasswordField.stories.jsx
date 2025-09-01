/* Файл: src/components/PasswordField.stories.jsx */
/* Назначение: Stories для компонента PasswordField */
/* Демонстрирует поле пароля с различными уровнями безопасности и состояниями */

import { useState } from 'react'
import { FaEye, FaEyeSlash, FaLock, FaShieldAlt, FaExclamationTriangle } from 'react-icons/fa'

// Компонент для демонстрации поля пароля
const PasswordField = ({
  label,
  placeholder,
  value,
  onChange,
  disabled,
  required,
  showStrength,
  showToggle,
  error
}) => {
  const [localValue, setLocalValue] = useState(value || '')
  const [isVisible, setIsVisible] = useState(false)

  const handleChange = (e) => {
    setLocalValue(e.target.value)
    onChange?.(e.target.value)
  }

  const toggleVisibility = () => {
    setIsVisible(!isVisible)
  }

  // Проверка силы пароля
  const getPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    return strength
  }

  const strength = getPasswordStrength(localValue)
  const strengthLabels = ['Очень слабый', 'Слабый', 'Средний', 'Хороший', 'Отличный']
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500']
  const strengthWidths = ['w-1/5', 'w-2/5', 'w-3/5', 'w-4/5', 'w-full']

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <div className="absolute left-3 top-3 text-gray-400">
          <FaLock size={16} />
        </div>
        <input
          type={isVisible ? 'text' : 'password'}
          placeholder={placeholder}
          value={localValue}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          className={`w-full px-3 py-2 pl-10 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
            showToggle ? 'pr-10' : ''
          } ${
            error
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:ring-minecraft-green'
          } ${
            disabled
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : 'bg-white'
          }`}
        />
        {showToggle && (
          <button
            type="button"
            onClick={toggleVisibility}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            disabled={disabled}
          >
            {isVisible ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
          </button>
        )}
      </div>

      {/* Индикатор силы пароля */}
      {showStrength && localValue && (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Сила пароля</span>
            <span>{strengthLabels[strength - 1] || 'Нет'}</span>
          </div>
          <div className="bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${strengthColors[strength - 1] || 'bg-gray-300'}`}
              style={{ width: strength > 0 ? `${(strength / 5) * 100}%` : '0%' }}
            ></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {strength === 0 && 'Добавьте символы для увеличения силы'}
            {strength === 1 && 'Добавьте буквы в разных регистрах'}
            {strength === 2 && 'Добавьте цифры'}
            {strength === 3 && 'Добавьте специальные символы'}
            {strength === 4 && 'Отличный пароль!'}
            {strength === 5 && 'Идеальная сила пароля!'}
          </div>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </div>
  )
}

// Wrapper компонент для демонстрации поля пароля
const PasswordFieldWrapper = ({ ...args }) => {
  const [value, setValue] = useState('')

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <PasswordField
        {...args}
        value={value}
        onChange={setValue}
      />
      <div className="mt-4 text-sm text-gray-600">
        <strong>Текущее значение:</strong> "{value.replace(/./g, '•')}" ({value.length} символов)
      </div>
    </div>
  )
}

export default {
  title: 'Components/PasswordField',
  component: PasswordField,
  parameters: {
    docs: {
      description: {
        component: 'Поле ввода пароля с индикацией силы, кнопкой показа/скрытия и валидацией.'
      }
    }
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Текст метки поля'
    },
    placeholder: {
      control: 'text',
      description: 'Текст плейсхолдера'
    },
    disabled: {
      control: 'boolean',
      description: 'Отключенное состояние'
    },
    required: {
      control: 'boolean',
      description: 'Обязательное поле'
    },
    showStrength: {
      control: 'boolean',
      description: 'Показывать индикатор силы пароля'
    },
    showToggle: {
      control: 'boolean',
      description: 'Показывать кнопку показа/скрытия'
    },
    error: {
      control: 'text',
      description: 'Текст ошибки валидации'
    }
  }
}

// Базовое поле пароля
export const Default = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: false,
    showStrength: false,
    showToggle: true,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля с индикатором силы
export const WithStrengthIndicator = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: true,
    showStrength: true,
    showToggle: true,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля с ошибкой
export const WithError = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: true,
    showStrength: false,
    showToggle: true,
    error: 'Пароль должен содержать минимум 8 символов'
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Отключенное поле пароля
export const Disabled = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: true,
    required: false,
    showStrength: false,
    showToggle: true,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля без кнопки показа
export const NoToggle = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: false,
    showStrength: false,
    showToggle: false,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля только с индикатором силы
export const StrengthOnly = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: false,
    showStrength: true,
    showToggle: false,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля с длинным лейблом
export const LongLabel = {
  args: {
    label: 'Введите новый пароль для вашей учетной записи',
    placeholder: '••••••••',
    disabled: false,
    required: true,
    showStrength: true,
    showToggle: true,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля с множественными ошибками
export const MultipleErrors = {
  args: {
    label: 'Пароль',
    placeholder: '••••••••',
    disabled: false,
    required: true,
    showStrength: true,
    showToggle: true,
    error: 'Пароль должен содержать заглавные и строчные буквы, цифры и специальные символы'
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}

// Поле пароля с длинным плейсхолдером
export const LongPlaceholder = {
  args: {
    label: 'Пароль',
    placeholder: 'Введите надежный пароль с буквами, цифрами и символами',
    disabled: false,
    required: false,
    showStrength: true,
    showToggle: true,
    error: ''
  },
  render: (args) => <PasswordFieldWrapper {...args} />
}
