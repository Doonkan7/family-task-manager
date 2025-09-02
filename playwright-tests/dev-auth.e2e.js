/* E2E тест: DEV-автовход и автосоздание профиля
 * Проверяет, что приложение в DEV-среде инициирует вход по переменным окружения
 * VITE_DEV_LOGIN_EMAIL/VITE_DEV_LOGIN_PASSWORD и успешно проходит стартовую загрузку UI.
 * Все комментарии на русском языке согласно требованиям.
 */

import { test, expect } from '@playwright/test'

// Вспомогательные константы из окружения (Playwright пробрасывает их в webServer.env)
const DEV_EMAIL = process.env.VITE_DEV_LOGIN_EMAIL || 'dev@example.com'
const DEV_PASSWORD = process.env.VITE_DEV_LOGIN_PASSWORD || 'dev-password'

/**
 * Настраивает моки для основных запросов Supabase, используемых автотестом системы и приложением.
 * Мы проверяем факт обращения к парол-based входу, чтобы подтвердить использование DEV-переменных.
 */
async function setupSupabaseDevAuthMocks(page) {
  // Флаг для проверки, что был вызван password grant
  let passwordGrantCalled = false
  // Флаг аутентификации: становится true после успешного логина
  let authenticated = false

  // Мок входа по паролю (grant_type=password)
  await page.route('**/auth/v1/token*', async (route, request) => {
    const url = new URL(request.url())
    // Пытаемся определить grant_type=password и извлечь email/password
    let parsedBody = {}
    let postText = ''
    try {
      parsedBody = request.postDataJSON?.() || {}
    } catch {
      // игнорируем, попробуем как form-encoded ниже
    }
    try {
      postText = request.postData?.() || ''
    } catch {
      postText = ''
    }
    // Если JSON пуст, пробуем распарсить form-encoded
    if ((!parsedBody || Object.keys(parsedBody).length === 0) && postText) {
      try {
        const params = new URLSearchParams(postText)
        parsedBody = Object.fromEntries(params.entries())
      } catch {
        parsedBody = {}
      }
    }

    const grantFromQuery = url.searchParams.get('grant_type')
    const grantFromBody = parsedBody.grant_type
    const isPasswordGrant = grantFromQuery === 'password' || grantFromBody === 'password'

    if (!isPasswordGrant) {
      return route.fallback()
    }

    // Проверяем учетные данные, если доступны в теле
    if (parsedBody.email) expect(parsedBody.email).toBe(DEV_EMAIL)
    if (parsedBody.password) expect(parsedBody.password).toBe(DEV_PASSWORD)
    passwordGrantCalled = true
    authenticated = true

    // Возвращаем успешный ответ аутентификации
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: 'fake-dev-token',
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: 'fake-refresh',
        user: {
          id: 'dev-user-id',
          email: DEV_EMAIL,
          user_metadata: { role: 'parent' }
        }
      })
    })
  })

  // Мок получения пользователя: до логина 401, после логина 200 с user
  await page.route('**/auth/v1/user', async (route) => {
    if (!authenticated) {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Unauthorized' })
      })
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'dev-user-id',
        email: DEV_EMAIL,
        user_metadata: { role: 'parent' }
      })
    })
  })

  // Мок простой проверки БД (families select limit 1)
  await page.route('**/rest/v1/families*', async (route) => {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([])
    })
  })

  // Мок профиля пользователя (users select maybeSingle/ single)
  await page.route('**/rest/v1/users*', async (route, request) => {
    if (request.method() === 'GET') {
      // Для maybeSingle() PostgREST возвращает 406, если строк нет
      return route.fulfill({
        status: 406,
        contentType: 'application/json',
        body: JSON.stringify({})
      })
    }

    if (request.method() === 'POST') {
      // Эмулируем вставку и возврат созданной строки
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'dev-user-id',
          email: DEV_EMAIL,
          role: 'parent',
          verified: true,
          family_id: null
        })
      })
    }

    return route.fallback()
  })

  return {
    isPasswordGrantCalled: () => passwordGrantCalled
  }
}

// Группа тестов для DEV-автовхода
test.describe('DEV-автовход', () => {
  test('инициирует вход по переменным окружения и показывает главный экран', async ({ page }) => {
    const { isPasswordGrantCalled } = await setupSupabaseDevAuthMocks(page)

    // Открываем приложение (Vite dev-сервер)
    await page.goto('/')

    // Ожидаем появления главного экрана приложения (заголовок в AppHeader)
    const appHeader = page.getByRole('heading', { name: 'Family Task', level: 1 }).first()
    await expect(appHeader).toBeVisible({ timeout: 15000 })

    // Ждем, пока SystemAutoTest.ensureDevAuth() инициирует вход (до 10 секунд)
    for (let i = 0; i < 20; i++) {
      if (isPasswordGrantCalled()) break
      await page.waitForTimeout(500)
    }

    // Проверяем, что был совершен запрос на вход по паролю с DEV-переменными
    expect(isPasswordGrantCalled()).toBeTruthy()

    // Дополнительно убеждаемся, что форма входа не показана
    await expect(page.locator('h1:has-text("Вход")')).toHaveCount(0)
  })
})
