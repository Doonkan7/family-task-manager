/* Файл: src/components/InputField.stories.jsx */
/* Назначение: Stories для компонента InputField */
/* Демонстрирует различные типы полей ввода и состояния валидации */

import { useState } from 'react'
import { FaEye, FaEyeSlash, FaEnvelope, FaUser, FaPhone, FaSearch } from 'react-icons/fa'

// Компонент для демонстрации поля ввода
const InputField = ({
  label,
  type,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  required,
  icon,
  showPasswordToggle,
  onTogglePassword,
  isPasswordVisible
}) => {
  const [localValue, setLocalValue] = useState(value || '')

  const handleChange = (e) => {
    setLocalValue(e.target.value)
    onChange?.(e.target.value)
  }

  const handleTogglePassword = () => {
    onTogglePassword?.()
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-3 text-gray-400">
            {icon}
          </div>
        )}
        <input
          type={isPasswordVisible ? 'text' : type}
          placeholder={placeholder}
          value={localValue}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
            icon ? 'pl-10' : ''
          } ${
            showPasswordToggle ? 'pr-10' : ''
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
        {showPasswordToggle && (
          <button
            type="button"
            onClick={handleTogglePassword}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
          >
            {isPasswordVisible ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </div>
  )
}

// Wrapper компонент для демонстрации поля ввода
const InputFieldWrapper = ({ ...args }) => {
  const [value, setValue] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <InputField
        {...args}
        value={value}
        onChange={setValue}
        isPasswordVisible={isPasswordVisible}
        onTogglePassword={() => setIsPasswordVisible(!isPasswordVisible)}
      />
      <div className="mt-4 text-sm text-gray-600">
        <strong>Текущее значение:</strong> "{value}"
      </div>
    </div>
  )
}

export default {
  title: 'Components/InputField',
  component: InputField,
  parameters: {
    docs: {
      description: {
        component: 'Универсальное поле ввода с поддержкой различных типов, иконок и валидации.'
      }
    }
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Текст метки поля'
    },
    type: {
      control: { type: 'select', options: ['text', 'email', 'password', 'tel', 'search', 'url'] },
      description: 'Тип поля ввода'
    },
    placeholder: {
      control: 'text',
      description: 'Текст плейсхолдера'
    },
    error: {
      control: 'text',
      description: 'Текст ошибки валидации'
    },
    disabled: {
      control: 'boolean',
      description: 'Отключенное состояние'
    },
    required: {
      control: 'boolean',
      description: 'Обязательное поле'
    },
    showPasswordToggle: {
      control: 'boolean',
      description: 'Показывать кнопку показа/скрытия пароля'
    }
  }
}

// Базовое текстовое поле
export const Default = {
  args: {
    label: 'Имя',
    type: 'text',
    placeholder: 'Введите ваше имя',
    required: false,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле с иконкой
export const WithIcon = {
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'your@email.com',
    icon: <FaEnvelope />,
    required: true,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле с ошибкой
export const WithError = {
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'your@email.com',
    icon: <FaEnvelope />,
    required: true,
    disabled: false,
    error: 'Некорректный формат email'
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Отключенное поле
export const Disabled = {
  args: {
    label: 'Имя',
    type: 'text',
    placeholder: 'Введите ваше имя',
    required: false,
    disabled: true,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле пароля
export const Password = {
  args: {
    label: 'Пароль',
    type: 'password',
    placeholder: '••••••••',
    showPasswordToggle: true,
    required: true,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле телефона
export const Phone = {
  args: {
    label: 'Телефон',
    type: 'tel',
    placeholder: '+7 (999) 123-45-67',
    icon: <FaPhone />,
    required: true,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле поиска
export const Search = {
  args: {
    label: 'Поиск',
    type: 'search',
    placeholder: 'Что ищем?',
    icon: <FaSearch />,
    required: false,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// URL поле
export const Url = {
  args: {
    label: 'Сайт',
    type: 'url',
    placeholder: 'https://example.com',
    required: false,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле с длинным плейсхолдером
export const LongPlaceholder = {
  args: {
    label: 'Подробное описание',
    type: 'text',
    placeholder: 'Опишите вашу задачу максимально подробно, чтобы было понятно, что именно нужно сделать',
    required: false,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле с длинным лейблом
export const LongLabel = {
  args: {
    label: 'Укажите ваше полное имя включая отчество',
    type: 'text',
    placeholder: 'Иванов Иван Иванович',
    icon: <FaUser />,
    required: true,
    disabled: false,
    error: ''
  },
  render: (args) => <InputFieldWrapper {...args} />
}

// Поле с множественными ошибками
export const MultipleErrors = {
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'your@email.com',
    icon: <FaEnvelope />,
    required: true,
    disabled: false,
    error: 'Email обязателен и должен быть в правильном формате'
  },
  render: (args) => <InputFieldWrapper {...args} />
}
