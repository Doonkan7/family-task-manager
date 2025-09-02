/* Общие моки Supabase для Playwright-тестов
 * Назначение: стабилизировать аутентификацию и базовые запросы БД (users, families)
 * Замечания:
 * - По умолчанию отключает DEV-автовход (все запросы на /auth/v1/token получают 401),
 *   пока вы явно не разрешите следующий логин через allowLoginOnce().
 * - Возвращает 200/401 для /auth/v1/user в зависимости от флага authenticated.
 * - Мокирует минимальные операции с таблицами users и families, чтобы не падать в ensureProfile().
 * - Все комментарии на русском языке по требованию пользователя.
 */

// Поддержка разбора тела запроса и определения email/пароля/типов grant
function parseAuthBody(request) {
  const method = request.method()
  if (method !== 'POST') return {}
  const headers = request.headers() || {}
  const contentType = headers['content-type'] || headers['Content-Type'] || ''
  const body = request.postData() || ''
  try {
    if (contentType.includes('application/json')) {
      const json = JSON.parse(body || '{}')
      return {
        email: json.email || json?.data?.email,
        password: json.password,
        grant_type: json.grant_type || json.grantType || undefined,
        refresh_token: json.refresh_token || json.refreshToken || undefined,
      }
    }
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const params = new URLSearchParams(body)
      return {
        email: params.get('email') || undefined,
        password: params.get('password') || undefined,
        grant_type: params.get('grant_type') || undefined,
        refresh_token: params.get('refresh_token') || undefined,
      }
    }
  } catch { void 0 }
  return {}
}

/**
 * Регистрирует базовые моки Supabase на странице
 * @param {import('@playwright/test').Page} page
 * @param {Object} options
 * @param {boolean} [options.initialAuthenticated=false] — начальное состояние аутентификации
 * @returns {Promise<{ allowLoginOnce: () => void, failNextLoginWith: (status:number, json?:any)=>void, setTokenDelayOnce: (ms:number)=>void }>} control API
 */
export async function setupBaseSupabaseMocks(page, { initialAuthenticated = false, user: userOverride = null } = {}) {
  // Флаги управления поведением маршрута токена
  let authenticated = !!initialAuthenticated
  let allowNextLogin = false
  let failNextLogin = null /* { status, json } */
  let nextTokenDelay = 0

  // Вспомогательный user-профиль
  const defaultUser = userOverride || {
    id: 'e2e-user-id',
    email: 'e2e@example.com',
    role: 'parent',
  }

  // Маршрут токена: по умолчанию блокируем DEV-автовход (401), пока явно не разрешим
  await page.route('**/auth/v1/token*', async (route, request) => {
    // Если тест хочет симулировать медленный ответ
    if (nextTokenDelay > 0) {
      await new Promise(r => setTimeout(r, nextTokenDelay))
      nextTokenDelay = 0
    }

    // Определяем тип grant из URL или тела
    const url = new URL(request.url())
    const queryGrant = url.searchParams.get('grant_type')
    const bodyInfo = parseAuthBody(request)
    const grantType = (queryGrant || bodyInfo.grant_type || '').toLowerCase()

    // Принудительная ошибка только для следующего password-логина
    if (failNextLogin && grantType === 'password') {
      const payload = failNextLogin
      failNextLogin = null
      authenticated = false
      return route.fulfill({ status: payload.status || 400, body: JSON.stringify(payload.json || { error: 'Invalid credentials' }) })
    }

    // Разрешить следующий логин один раз — ТОЛЬКО для grant_type=password
    if (allowNextLogin && grantType === 'password') {
      allowNextLogin = false
      const { email } = bodyInfo
      const userEmail = email || defaultUser.email
      authenticated = true
      return route.fulfill({
        status: 200,
        body: JSON.stringify({ access_token: 'pw-e2e-token', user: { ...defaultUser, email: userEmail } })
      })
    }

    // Обработка обновления токена по refresh_token: разрешаем только если уже аутентифицированы
    if (grantType === 'refresh_token') {
      if (authenticated) {
        return route.fulfill({
          status: 200,
          body: JSON.stringify({ access_token: 'pw-e2e-token-refresh', token_type: 'bearer', expires_in: 3600 })
        })
      }
      // Если не аутентифицированы — 401, не расходуя allowNextLogin
      return route.fulfill({ status: 401, body: JSON.stringify({ error: 'Unauthorized' }) })
    }

    // По умолчанию: запрещаем (эмулируем отклонение DEV-автовхода)
    authenticated = false
    return route.fulfill({ status: 401, body: JSON.stringify({ error: 'Unauthorized' }) })
  })

  // Текущий пользователь: 200 если вошли, иначе 401
  await page.route('**/auth/v1/user*', async (route) => {
    if (authenticated) {
      return route.fulfill({ status: 200, body: JSON.stringify({ user: defaultUser }) })
    }
    return route.fulfill({ status: 401, body: JSON.stringify({}) })
  })

  // Logout
  await page.route('**/auth/v1/logout*', async (route) => {
    authenticated = false
    return route.fulfill({ status: 200, body: JSON.stringify({}) })
  })

  // REST: users — минимальная поддержка select/insert/update, чтобы не ломаться в ensureProfile()
  await page.route('**/rest/v1/users*', async (route, request) => {
    const url = new URL(request.url())
    const method = request.method()

    // GET: возвращаем один профиль пользователя с family_id = null
    if (method === 'GET') {
      // Id из query ?id=eq.<uuid>
      const idEq = url.searchParams.get('id') || ''
      const idMatch = idEq.includes('eq.') ? idEq.split('eq.')[1] : defaultUser.id
      const profile = { id: idMatch, email: defaultUser.email, family_id: null, role: defaultUser.role }
      // Возвращаем объект, чтобы .single() не падал
      return route.fulfill({ status: 200, body: JSON.stringify(profile) })
    }

    // INSERT/POST — возвращаем вставленный профиль
    if (method === 'POST') {
      const body = request.postDataJSON?.() || {}
      const inserted = Array.isArray(body) ? body[0] : body
      return route.fulfill({ status: 201, body: JSON.stringify(inserted || {}) })
    }

    // UPDATE/PATCH — возвращаем обновленный профиль
    if (method === 'PATCH') {
      const body = request.postDataJSON?.() || {}
      const updated = { id: defaultUser.id, email: defaultUser.email, role: defaultUser.role, family_id: body.family_id || null }
      return route.fulfill({ status: 200, body: JSON.stringify(updated) })
    }

    // Остальное
    return route.fulfill({ status: 200, body: JSON.stringify({}) })
  })

  // REST: families — минимальная поддержка select/insert
  await page.route('**/rest/v1/families*', async (route, request) => {
    const method = request.method()

    if (method === 'GET') {
      return route.fulfill({ status: 200, body: JSON.stringify([]) })
    }

    if (method === 'POST') {
      const created = { family_id: 'mock-family-id', family_name: 'Mock Семья' }
      return route.fulfill({ status: 201, body: JSON.stringify(created) })
    }

    return route.fulfill({ status: 200, body: JSON.stringify([]) })
  })

  // Управляющее API для тестов
  return {
    // Разрешить следующий запрос /auth/v1/token (после клика "Войти")
    allowLoginOnce: () => { allowNextLogin = true },
    // Сымитировать неуспешный логин (ровно для следующего запроса токена)
    failNextLoginWith: (status = 400, json = { error: 'Invalid email or password' }) => { failNextLogin = { status, json } },
    // Задержка ответа токена только для следующего запроса
    setTokenDelayOnce: (ms = 0) => { nextTokenDelay = ms },
  }
}
