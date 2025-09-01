/* Файл: src/components/Notification.stories.jsx */
/* Назначение: Stories для компонента Notification */
/* Демонстрирует различные типы уведомлений */

import { useEffect } from 'react'
import Notification from './Notification'
import { NotificationProvider, useNotification } from '../contexts/NotificationContext'

// Декоратор для предоставления контекста
const NotificationDecorator = (Story) => (
  <NotificationProvider>
    <Story />
    <Notification />
  </NotificationProvider>
)

// Компонент для демонстрации уведомлений
const NotificationDemo = ({ type, message, duration }) => {
  const { addNotification } = useNotification()

  useEffect(() => {
    addNotification(message, type, duration)
  }, [addNotification, message, type, duration])

  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Демонстрация уведомления</h3>
      <p className="text-gray-600">
        Уведомление типа <strong>{type}</strong> появится автоматически
      </p>
      <p className="text-sm text-gray-500 mt-2">
        Сообщение: "{message}"
      </p>
    </div>
  )
}

export default {
  title: 'Components/Notification',
  component: Notification,
  decorators: [NotificationDecorator],
  parameters: {
    docs: {
      description: {
        component: 'Компонент для отображения уведомлений пользователя. Поддерживает различные типы уведомлений с автоматическим исчезновением.'
      }
    }
  },
  argTypes: {
    type: {
      control: { type: 'select' },
      options: ['success', 'error', 'warning', 'info'],
      description: 'Тип уведомления'
    },
    message: {
      control: 'text',
      description: 'Текст уведомления'
    },
    duration: {
      control: { type: 'number', min: 1000, max: 10000, step: 1000 },
      description: 'Длительность отображения в миллисекундах'
    }
  }
}

// Базовое уведомление
export const Default = {
  args: {
    type: 'info',
    message: 'Это информационное уведомление',
    duration: 5000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Уведомление об успехе
export const Success = {
  args: {
    type: 'success',
    message: 'Задача выполнена успешно!',
    duration: 4000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Уведомление об ошибке
export const Error = {
  args: {
    type: 'error',
    message: 'Произошла ошибка при выполнении действия',
    duration: 6000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Предупреждающее уведомление
export const Warning = {
  args: {
    type: 'warning',
    message: 'Внимание: проверьте введенные данные',
    duration: 5000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Длинное уведомление
export const LongMessage = {
  args: {
    type: 'info',
    message: 'Это очень длинное уведомление с подробным описанием того, что произошло в системе и какие действия были выполнены пользователем.',
    duration: 8000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Короткое уведомление
export const ShortMessage = {
  args: {
    type: 'success',
    message: 'Готово!',
    duration: 2000
  },
  render: (args) => <NotificationDemo {...args} />
}

// Несколько уведомлений подряд
const MultipleNotificationsDemo = () => {
  const { addNotification } = useNotification()

  useEffect(() => {
    const messages = [
      { type: 'success', message: 'Первое уведомление', delay: 0 },
      { type: 'warning', message: 'Второе уведомление', delay: 1000 },
      { type: 'error', message: 'Третье уведомление', delay: 2000 },
      { type: 'info', message: 'Четвертое уведомление', delay: 3000 }
    ]

    messages.forEach(({ type, message, delay }) => {
      setTimeout(() => {
        addNotification(message, type, 4000)
      }, delay)
    })
  }, [addNotification])

  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">Несколько уведомлений</h3>
      <p className="text-gray-600">
        Будет показано 4 уведомления разных типов по порядку
      </p>
    </div>
  )
}

export const MultipleNotifications = {
  render: () => <MultipleNotificationsDemo />
}

// Уведомление без автозакрытия
export const Persistent = {
  args: {
    type: 'info',
    message: 'Это уведомление не исчезнет автоматически',
    duration: 0
  },
  render: (args) => <NotificationDemo {...args} />
}
