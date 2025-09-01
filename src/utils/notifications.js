/* Файл: src/utils/notifications.js */
/* Назначение: Утилиты для работы с уведомлениями браузера */
/*
 * Функции:
 * - requestNotificationPermission: Запрос разрешения на уведомления
 * - showNotification: Показать уведомление
 * - checkNotificationSupport: Проверка поддержки уведомлений
 */

/* jshint esversion: 9 */
/* jshint ignore: start */

/**
 * Проверка поддержки уведомлений браузером
 */
export const checkNotificationSupport = () => {
  return 'Notification' in window
}

/**
 * Запрос разрешения на уведомления
 */
export const requestNotificationPermission = async () => {
  if (!checkNotificationSupport()) {
    console.warn('Этот браузер не поддерживает уведомления')
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission === 'denied') {
    console.warn('Пользователь запретил уведомления')
    return false
  }

  try {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  } catch (error) {
    console.error('Ошибка запроса разрешения на уведомления:', error)
    return false
  }
}

/**
 * Показать уведомление
 * @param {string} title - Заголовок уведомления
 * @param {Object} options - Опции уведомления
 */
export const showNotification = (title, options = {}) => {
  if (!checkNotificationSupport() || Notification.permission !== 'granted') {
    console.warn('Уведомления не поддерживаются или не разрешены')
    return null
  }

  try {
    const notification = new Notification(title, {
      icon: '/vite.svg', // Иконка приложения
      badge: '/vite.svg',
      ...options
    })

    // Автоматическое закрытие через 5 секунд
    setTimeout(() => {
      notification.close()
    }, 5000)

    // Обработка клика по уведомлению
    notification.onclick = () => {
      window.focus()
      notification.close()
    }

    return notification
  } catch (error) {
    console.error('Ошибка создания уведомления:', error)
    return null
  }
}

/**
 * Показать уведомление о новой задаче
 * @param {Object} task - Объект задачи
 */
export const showNewTaskNotification = (task) => {
  showNotification('Новая задача!', {
    body: `Получена новая задача: ${task.title}`,
    tag: 'new-task',
    requireInteraction: false
  })
}

/**
 * Показать уведомление о подтверждении задачи
 * @param {Object} task - Объект задачи
 */
export const showTaskConfirmedNotification = (task) => {
  showNotification('Задача подтверждена!', {
    body: `Задача "${task.title}" подтверждена родителем`,
    tag: 'task-confirmed',
    requireInteraction: false
  })
}

/**
 * Показать уведомление о награде
 * @param {Object} reward - Объект награды
 */
export const showRewardNotification = (reward) => {
  showNotification('Получена награда!', {
    body: `Поздравляем! Вы получили награду: ${reward.title}`,
    tag: 'reward',
    requireInteraction: true
  })
}

/* jshint ignore: end */
