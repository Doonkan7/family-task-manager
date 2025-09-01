/* Файл: src/components/StatusPanel.stories.jsx */
/* Назначение: Stories для компонента StatusPanel */
/* Демонстрирует панель статуса с различными состояниями и индикаторами */

import { FaCheckCircle, FaExclamationTriangle, FaClock, FaInfo, FaSpinner, FaTimes, FaWifi, FaWifiSlash } from 'react-icons/fa'

// Компонент для демонстрации панели статуса
const StatusPanel = ({ type, title, message, showIcon, showClose, onClose, variant }) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: <FaCheckCircle className="text-green-500" />
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: <FaExclamationTriangle className="text-yellow-500" />
        }
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: <FaTimes className="text-red-500" />
        }
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          icon: <FaInfo className="text-blue-500" />
        }
      case 'loading':
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: <FaSpinner className="text-gray-500 animate-spin" />
        }
      case 'network':
        return {
          bg: 'bg-purple-50',
          border: 'border-purple-200',
          text: 'text-purple-800',
          icon: variant === 'offline' ? <FaWifiSlash className="text-purple-500" /> : <FaWifi className="text-purple-500" />
        }
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          icon: <FaInfo className="text-gray-500" />
        }
    }
  }

  const styles = getTypeStyles()

  return (
    <div className={`p-4 rounded-lg border ${styles.bg} ${styles.border}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          {showIcon && (
            <div className="flex-shrink-0">
              {styles.icon}
            </div>
          )}
          <div className="flex-1">
            {title && (
              <h4 className={`font-semibold ${styles.text} mb-1`}>
                {title}
              </h4>
            )}
            <p className={`text-sm ${styles.text}`}>
              {message}
            </p>
          </div>
        </div>
        {showClose && (
          <button
            onClick={onClose}
            className={`ml-4 text-sm hover:opacity-75 ${styles.text}`}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}

export default {
  title: 'Components/StatusPanel',
  component: StatusPanel,
  parameters: {
    docs: {
      description: {
        component: 'Панель статуса для отображения различных уведомлений и состояний системы.'
      }
    }
  },
  argTypes: {
    type: {
      control: { type: 'select', options: ['success', 'warning', 'error', 'info', 'loading', 'network'] },
      description: 'Тип статуса'
    },
    title: {
      control: 'text',
      description: 'Заголовок панели'
    },
    message: {
      control: 'text',
      description: 'Основное сообщение'
    },
    showIcon: {
      control: 'boolean',
      description: 'Показывать иконку'
    },
    showClose: {
      control: 'boolean',
      description: 'Показывать кнопку закрытия'
    },
    variant: {
      control: { type: 'select', options: ['default', 'offline', 'online'] },
      description: 'Вариант для типа network'
    }
  }
}

// Панель успеха
export const Success = {
  args: {
    type: 'success',
    title: 'Успешно!',
    message: 'Задача выполнена и отмечена как завершенная.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель предупреждения
export const Warning = {
  args: {
    type: 'warning',
    title: 'Внимание',
    message: 'У вас есть незавершенные задачи. Пожалуйста, проверьте их.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель ошибки
export const Error = {
  args: {
    type: 'error',
    title: 'Ошибка',
    message: 'Не удалось сохранить изменения. Попробуйте еще раз.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель информации
export const Info = {
  args: {
    type: 'info',
    title: 'Информация',
    message: 'Новые функции доступны в приложении. Проверьте настройки.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель загрузки
export const Loading = {
  args: {
    type: 'loading',
    title: 'Загрузка',
    message: 'Пожалуйста, подождите, данные обновляются...',
    showIcon: true,
    showClose: false,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} />
}

// Панель сети (онлайн)
export const NetworkOnline = {
  args: {
    type: 'network',
    title: 'Подключение восстановлено',
    message: 'Интернет-соединение активно. Синхронизация данных.',
    showIcon: true,
    showClose: true,
    variant: 'online'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель сети (оффлайн)
export const NetworkOffline = {
  args: {
    type: 'network',
    title: 'Нет подключения',
    message: 'Интернет-соединение отсутствует. Работа в оффлайн режиме.',
    showIcon: true,
    showClose: false,
    variant: 'offline'
  },
  render: (args) => <StatusPanel {...args} />
}

// Панель без заголовка
export const NoTitle = {
  args: {
    type: 'info',
    title: '',
    message: 'Это простое информационное сообщение без заголовка.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель без иконки
export const NoIcon = {
  args: {
    type: 'success',
    title: 'Готово',
    message: 'Все задачи синхронизированы с сервером.',
    showIcon: false,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель без кнопки закрытия
export const NoClose = {
  args: {
    type: 'warning',
    title: 'Важное уведомление',
    message: 'Это уведомление нельзя закрыть. Оно исчезнет автоматически.',
    showIcon: true,
    showClose: false,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} />
}

// Панель с длинным текстом
export const LongMessage = {
  args: {
    type: 'info',
    title: 'Подробная информация',
    message: 'Это очень длинное сообщение с подробным описанием того, что произошло в системе. Здесь может быть много текста, который объясняет пользователю все детали произошедшего события или изменения.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}

// Панель с коротким текстом
export const ShortMessage = {
  args: {
    type: 'success',
    title: 'OK',
    message: 'Готово.',
    showIcon: true,
    showClose: true,
    variant: 'default'
  },
  render: (args) => <StatusPanel {...args} onClose={() => alert('Панель закрыта')} />
}
