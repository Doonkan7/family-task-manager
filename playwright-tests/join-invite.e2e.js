/* E2E тест: Страница присоединения к семье по приглашению
 * Проверяет, что страница /join/:inviteCode корректно валидирует код,
 * запрашивает данные семьи через RPC get_family_by_invite и выполняет присоединение
 * через RPC join_family_by_invite. Все комментарии на русском языке.
 */

import { test, expect } from '@playwright/test'

const DEV_EMAIL = process.env.VITE_DEV_LOGIN_EMAIL || 'dev@example.com'
const DEV_PASSWORD = process.env.VITE_DEV_LOGIN_PASSWORD || 'dev-password'

// Тестовый валидный код приглашения (HEX 8 символов)
const VALID_INVITE = 'ABCD1234'

/**
 * Базовые моки Supabase для авторизации и профиля, чтобы фокусироваться на логике join.
 */
async function setupBaseSupabaseMocks(page) {
  // Флаг аутентификации: становится true после успешного логина
  let authenticated = false

  // Вход по паролю (grant_type=password) с поддержкой JSON и form-encoded
  await page.route('**/auth/v1/token*', async (route, request) => {
    const url = new URL(request.url())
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
    if (!isPasswordGrant) return route.fallback()

    if (parsedBody.email) expect(parsedBody.email).toBe(DEV_EMAIL)
    if (parsedBody.password) expect(parsedBody.password).toBe(DEV_PASSWORD)
    authenticated = true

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

  // families select limit 1 — возвращаем пусто
  await page.route('**/rest/v1/families*', async (route) => {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([])
    })
  })

  // users — поддержка разных select-запросов
  await page.route('**/rest/v1/users*', async (route, request) => {
    if (request.method() === 'GET') {
      const url = new URL(request.url())
      const select = url.searchParams.get('select') || ''
      // Если проверяют только family_id (JoinFamily) — отдаем объект с family_id: null
      if (select.includes('family_id')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'dev-user-id', email: DEV_EMAIL, role: 'parent', verified: true, family_id: null })
        })
      }
      // Для общего select('*') (App.ensureProfile) — вернем профиль, чтобы избежать вставок
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 'dev-user-id', email: DEV_EMAIL, role: 'parent', verified: true, family_id: null })
      })
    }
    if (request.method() === 'POST') {
      // Заглушка на случай вставки
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ id: 'dev-user-id', email: DEV_EMAIL, role: 'parent', verified: true, family_id: null })
      })
    }
    return route.fallback()
  })

  // Текущий пользователь: до логина 401, после логина 200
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

  // (дублированные моки families/users удалены)
}

/**
 * Моки RPC для приглашений: get_family_by_invite и join_family_by_invite
 */
async function setupInvitationRpcMocks(page) {
  // Проверка кода приглашения
  await page.route('**/rest/v1/rpc/get_family_by_invite', async (route, request) => {
    const body = request.postDataJSON?.() || {}
    // Frontend нормализует код в верхний регистр и ожидает p_invite_code
    expect(typeof body.p_invite_code).toBe('string')
    expect(body.p_invite_code).toMatch(/^[A-F0-9]{8}$/)

    // Возвращаем семью для валидного кода, иначе пустой массив
    if (body.p_invite_code === VALID_INVITE) {
      // Компонент обрабатывает массив или объект — вернем массив с единственным объектом
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ family_id: 'fam-1', family_name: 'Тестовая семья', invite_code: VALID_INVITE }])
      })
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
  })

  // Присоединение к семье
  await page.route('**/rest/v1/rpc/join_family_by_invite', async (route, request) => {
    const body = request.postDataJSON?.() || {}
    expect(body.p_invite_code).toBe(VALID_INVITE)
    // Успех без тела
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(null) })
  })
}

// Группа тестов для страницы /join/:inviteCode
test.describe('Страница приглашения /join/:inviteCode', () => {
  test('валидный код — показывает семью и успешно присоединяет', async ({ page }) => {
    await setupBaseSupabaseMocks(page)
    await setupInvitationRpcMocks(page)

    // Шаг 1: открываем корень, чтобы запустить DEV-автовход (SystemAutoTest в App)
    await page.goto('/')
    const appHeader = page.getByRole('heading', { name: 'Family Task', level: 1 }).first()
    await expect(appHeader).toBeVisible({ timeout: 15000 })

    // Шаг 2: переходим на страницу приглашения с валидным кодом
    await page.goto(`/join/${VALID_INVITE}`)

    // Дожидаемся, что сессия подтверждена и выполнены необходимые запросы страницы
    await page.waitForResponse((res) => res.url().includes('/auth/v1/user') && res.status() === 200, { timeout: 10000 })
    await page.waitForResponse((res) => res.url().includes('/rest/v1/rpc/get_family_by_invite') && res.request().method() === 'POST', { timeout: 10000 })
    await page.waitForResponse((res) => res.url().includes('/rest/v1/users') && res.request().method() === 'GET', { timeout: 10000 })

    // Информация о семье отображается
    await expect(page.getByRole('heading', { name: 'Тестовая семья' })).toBeVisible()
    await expect(page.locator('p:has-text("Код приглашения:")')).toBeVisible()
    await expect(page.getByText(VALID_INVITE, { exact: true })).toBeVisible()

    // Нажимаем "Присоединиться"
    await page.click('button:has-text("Присоединиться")')

    // Успешное сообщение и секция успеха
    await expect(page.locator('text="Добро пожаловать в семью!"')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=Перенаправление на главную')).toBeVisible()
  })

  test('невалидный код — сразу показывает ошибку валидации', async ({ page }) => {
    await setupBaseSupabaseMocks(page)
    // Для невалидного кода RPC вызываться не должен, но на всякий случай добавим заглушку
    await page.route('**/rest/v1/rpc/get_family_by_invite', (route) => route.fulfill({ status: 200, body: JSON.stringify([]) }))

    // Сначала логинимся через корневой маршрут
    await page.goto('/')
    const appHeader = page.getByRole('heading', { name: 'Family Task', level: 1 }).first()
    await expect(appHeader).toBeVisible({ timeout: 15000 })
    // Дожидаемся подтверждения сессии
    await page.waitForResponse((res) => res.url().includes('/auth/v1/user') && res.status() === 200, { timeout: 10000 })

    // Переходим на страницу с невалидным кодом (не HEX/8)
    await page.goto('/join/invalid')

    // Ожидаем экран ошибки
    await expect(page.getByText('Ошибка приглашения', { exact: true })).toBeVisible()
    await expect(page.getByText('Недействительный код приглашения', { exact: true })).toBeVisible()
  })
})
