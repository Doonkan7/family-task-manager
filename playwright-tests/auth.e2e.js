/* E2E тесты аутентификации
 * Проверяет полные сценарии входа, регистрации и выхода
 */

import { test, expect } from '@playwright/test'
import { AuthHelpers, WaitHelpers } from './utils/helpers.js'
import { setupBaseSupabaseMocks } from './utils/supabaseMocks.js'

test.describe('Аутентификация пользователей', () => {
  let authHelpers
  let waitHelpers
  let supabase

  test.beforeEach(async ({ page }) => {
    authHelpers = new AuthHelpers(page)
    waitHelpers = new WaitHelpers(page)
    // Регистрируем базовые моки Supabase (по умолчанию DEV-автовход заблокирован)
    supabase = await setupBaseSupabaseMocks(page)
    // Фиксируем выбранную роль, чтобы не попасть в онбординг (см. Login.jsx)
    await page.addInitScript(() => {
      try { localStorage.setItem('selectedRole', 'parent') } catch { /* ignore */ }
    })
  })

  test.describe('Страница входа', () => {
    test('отображает форму входа при загрузке', async ({ page }) => {
      await page.goto('/')
      
      // Проверяем основные элементы формы входа
      await expect(page.locator('h1:has-text("Вход")')).toBeVisible()
      await expect(page.locator('input[type="email"]')).toBeVisible()
      await expect(page.locator('input[type="password"]')).toBeVisible()
      await expect(page.locator('button:has-text("ВОЙТИ")')).toBeVisible()
      await expect(page.locator('text="Нет аккаунта? Зарегистрируйтесь"')).toBeVisible()
    })

    test('переключается между формами входа и регистрации', async ({ page }) => {
      await page.goto('/')
      
      // Переключаемся на регистрацию
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      await expect(page.locator('h1:has-text("Регистрация")')).toBeVisible()
      await expect(page.locator('text="ВЫБЕРИТЕ СВОЮ РОЛЬ В СЕМЬЕ"')).toBeVisible() // Выбор роли карточками
      await expect(page.locator('input[type="tel"]')).toBeVisible() // Поле телефона
      
      // Переключаемся обратно на вход
      await page.click('text="Уже есть аккаунт? Войдите"')
      await expect(page.locator('h1:has-text("Вход")')).toBeVisible()
    })

    test('валидирует обязательные поля при входе', async ({ page }) => {
      await page.goto('/')
      
      // Пытаемся войти без заполнения полей
      await page.click('button:has-text("ВОЙТИ")')
      
      // Проверяем, что поля стали невалидными
      const emailInput = page.locator('input[type="email"]')
      const passwordInput = page.locator('input[type="password"]')
      
      await expect(emailInput).toHaveAttribute('required')
      await expect(passwordInput).toHaveAttribute('required')
    })
  })

  test.describe('Процесс входа', () => {
    test('успешно выполняет вход с корректными данными', async ({ page }) => {
      // Разрешаем РОВНО один успешный логин
      supabase.allowLoginOnce()

      await page.goto('/')
      
      // Заполняем форму входа
      await page.fill('input[type="email"]', 'test@example.com')
      await page.fill('input[type="password"]', 'password123')
      
      // Нажимаем кнопку входа
      await page.click('button:has-text("ВОЙТИ")')
      
      // Ожидаем успешного входа
      await waitHelpers.waitForPageLoad()
      await expect(page.locator('text="Family Task Manager"')).toBeVisible({ timeout: 10000 })
    })

    test('отображает ошибку при неверных данных входа', async ({ page }) => {
      // Следующий логин завершится ошибкой 400
      supabase.failNextLoginWith(400, { error: 'Invalid email or password' })

      await page.goto('/')
      
      // Заполняем форму неверными данными
      await page.fill('input[type="email"]', 'wrong@example.com')
      await page.fill('input[type="password"]', 'wrongpassword')
      
      // Пытаемся войти
      await page.click('button:has-text("ВОЙТИ")')
      
      // Ожидаем сообщение об ошибке
      await expect(page.locator('text*="Ошибка"')).toBeVisible({ timeout: 5000 })
    })

    test('показывает индикатор загрузки во время входа', async ({ page }) => {
      // Замедляем ответ токена и разрешаем один успешный вход
      supabase.setTokenDelayOnce(2000)
      supabase.allowLoginOnce()

      await page.goto('/')
      
      await page.fill('input[type="email"]', 'test@example.com')
      await page.fill('input[type="password"]', 'password123')
      
      // Нажимаем кнопку входа
      await page.click('button:has-text("ВОЙТИ")')
      
      // Проверяем индикатор загрузки и disabled у кнопки отправки формы
      const submitBtn = page.locator('form button[type="submit"]')
      await expect(submitBtn).toBeDisabled()
      await expect(submitBtn).toContainText('Загрузка...')
    })
  })

  test.describe('Процесс регистрации', () => {
    test('успешно регистрирует нового пользователя-родителя', async ({ page }) => {
      // Подготавливаем моки для регистрации
      await page.route('**/auth/v1/signup*', async route => {
        const json = {
          user: {
            id: 'new-user-id',
            email: 'newparent@example.com',
            role: 'parent'
          }
        }
        await route.fulfill({ json })
      })

      await page.goto('/')
      
      // Переключаемся на регистрацию
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      
      // Заполняем форму регистрации
      await page.fill('input[type="email"]', 'newparent@example.com')
      await page.fill('input[type="password"]', 'password123')
      await page.fill('input[type="tel"]', '+79001234567')
      await page.click('text="Я РОДИТЕЛЬ"')
      
      // Отправляем форму
      await page.click('button:has-text("НАЧАТЬ ПРИКЛЮЧЕНИЕ")')
      
      // Ожидаем успешной регистрации
      await expect(page.locator('text*="Регистрация успешна"')).toBeVisible({ timeout: 10000 })
    })

    test('регистрирует ребенка с кодом семьи', async ({ page }) => {
      await page.route('**/auth/v1/signup*', async route => {
        const json = {
          user: {
            id: 'new-child-id',
            email: 'child@example.com',
            role: 'child'
          }
        }
        await route.fulfill({ json })
      })

      await page.goto('/')
      
      // Переключаемся на регистрацию
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      
      // Заполняем форму для ребенка
      await page.fill('input[type="email"]', 'child@example.com')
      await page.fill('input[type="password"]', 'password123')
      await page.click('text="Я РЕБЕНОК"')
      
      // Отправляем форму
      await page.click('button:has-text("НАЧАТЬ ПРИКЛЮЧЕНИЕ")')
      
      // Ожидаем успешной регистрации
      await expect(page.locator('text*="Регистрация успешна"')).toBeVisible({ timeout: 10000 })
    })

    test('отображает ошибку при существующем email', async ({ page }) => {
      await page.route('**/auth/v1/signup*', async route => {
        await route.fulfill({
          status: 400,
          json: { error: 'Email already exists' }
        })
      })

      await page.goto('/')
      
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      
      await page.fill('input[type="email"]', 'existing@example.com')
      await page.fill('input[type="password"]', 'password123')
      
      await page.click('button:has-text("НАЧАТЬ ПРИКЛЮЧЕНИЕ")')
      
      await expect(page.locator('text*="Email already exists"')).toBeVisible({ timeout: 5000 })
    })
  })

  test.describe('Toast уведомления', () => {
    test('показывает и скрывает toast уведомления', async ({ page }) => {
      await page.route('**/auth/v1/signup*', async route => {
        const json = { user: { id: 'test-id', email: 'test@example.com' } }
        await route.fulfill({ json })
      })

      await page.goto('/')
      
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      await page.fill('input[type="email"]', 'test@example.com')
      await page.fill('input[type="password"]', 'password123')
      await page.click('button:has-text("НАЧАТЬ ПРИКЛЮЧЕНИЕ")')
      
      // Проверяем появление toast
      const toast = page.locator('text*="Мы отправили вам письмо"')
      await expect(toast).toBeVisible({ timeout: 5000 })
      
      // Ждем автоматического скрытия toast (через 5 секунд)
      await expect(toast).toBeHidden({ timeout: 7000 })
    })
  })

  test.describe('Выход из системы', () => {
    test('успешно выполняет выход', async ({ page }) => {
      // Сначала разрешаем вход и выполняем логин
      supabase.allowLoginOnce()
      await authHelpers.login('test@example.com', 'password123')
      
      // Проверяем, что мы в системе
      await expect(page.locator('text="Family Task Manager"')).toBeVisible()
      
      // Выходим
      await page.click('button:has-text("🚪 Выйти")')
      
      // Проверяем возврат на страницу входа
      await expect(page.locator('h1:has-text("Вход")')).toBeVisible({ timeout: 5000 })
    })
  })

  test.describe('Адаптивность', () => {
    test('корректно отображается на мобильных устройствах', async ({ page }) => {
      // Устанавливаем размер мобильного устройства
      await page.setViewportSize({ width: 375, height: 667 })
      
      await page.goto('/')
      
      // Проверяем, что форма видна и доступна
      await expect(page.locator('h1:has-text("Вход")')).toBeVisible()
      await expect(page.locator('input[type="email"]')).toBeVisible()
      await expect(page.locator('input[type="password"]')).toBeVisible()
      await expect(page.locator('button:has-text("ВОЙТИ")')).toBeVisible()
      
      // Переключаемся на регистрацию
      await page.click('text="Нет аккаунта? Зарегистрируйтесь"')
      
      // Проверяем, что все поля доступны (карточки ролей и телефон)
      await expect(page.locator('text="ВЫБЕРИТЕ СВОЮ РОЛЬ В СЕМЬЕ"')).toBeVisible()
      await expect(page.locator('text="Я РОДИТЕЛЬ"')).toBeVisible()
      await expect(page.locator('text="Я РЕБЕНОК"')).toBeVisible()
      await expect(page.locator('input[type="tel"]')).toBeVisible()
    })

    test('корректно отображается на планшетах', async ({ page }) => {
      // Устанавливаем размер планшета
      await page.setViewportSize({ width: 768, height: 1024 })
      
      await page.goto('/')
      
      // Проверяем адаптивность
      await expect(page.locator('h1:has-text("Вход")')).toBeVisible()
      await expect(page.locator('.max-w-md')).toBeVisible() // Проверяем CSS класс
    })
  })

  test.describe('Доступность', () => {
    test('поддерживает навигацию с клавиатуры', async ({ page }) => {
      await page.goto('/')
      
      // Используем Tab для навигации
      await page.keyboard.press('Tab')
      await expect(page.locator('input[type="email"]')).toBeFocused()
      
      await page.keyboard.press('Tab')
      await expect(page.locator('input[type="password"]')).toBeFocused()
      
      await page.keyboard.press('Tab')
      await expect(page.locator('button:has-text("ВОЙТИ")')).toBeFocused()
    })

    test('имеет правильные aria-labels и роли', async ({ page }) => {
      await page.goto('/')
      
      // Проверяем accessibility атрибуты
      const emailInput = page.locator('input[type="email"]')
      const passwordInput = page.locator('input[type="password"]')
      
      await expect(emailInput).toHaveAttribute('required')
      await expect(passwordInput).toHaveAttribute('required')
      
      // Проверяем, что labels связаны с inputs
      const emailLabel = page.locator('label[for="email-input"]')
      const passwordLabel = page.locator('label[for="password-input"]')
      
      await expect(emailLabel).toBeVisible()
      await expect(passwordLabel).toBeVisible()
    })
  })
})
