# ТЗ: Полный редизайн фронтенда на базе текущего backend (Supabase)

Версия: 2025-09-02
Ответственный за реализацию: Frontend‑разработчик (генеративный ИИ)

## 1. Цель и ограничения
- Цель: создать новый фронтенд (SPA) с нуля, не меняя backend (Supabase: Auth + Postgres с RLS).
- Источник данных: только Supabase через `@supabase/supabase-js`.
- Запрещено: изменение схемы БД, RLS, серверных функций/эндпоинтов.
- Размещение нового фронтенда: каталог `frontend-v2/` рядом с текущим проектом.

## 2. Технологический стек
- React 19 + TypeScript + Vite.
- React Router для маршрутизации.
- TanStack Query (React Query) для серверного состояния и кэширования.
- Стили: гибрид Tailwind CSS + CSS‑токены (CSS Variables).
- i18n: ru-RU по умолчанию, архитектурная готовность к мультиязычности.
- Доступность: WCAG 2.1 AA.

## 3. Данные и контракт (по `database-schema.sql`)
Использовать только эти таблицы/поля:
- `families(family_id, family_name, created_at, updated_at)`
- `users(id, email, phone, role['parent'|'child'|'admin'], family_id, verified, created_at, updated_at)`
- `tasks(id, title, description, family_id, created_by, assigned_to, status['pending'|'in_progress'|'completed'], priority['low'|'medium'|'high'|'urgent'], reward_coins, project_category, category, created_at, updated_at, completed_at)`
- `rewards(id, family_id, title, description, cost_stars, cost_money, category['toy'|'activity'|'privilege'|'treat'|'general'], is_active, created_at)`
- `user_balances(id, user_id, total_stars, total_money, total_screen_time, updated_at)`
- `history(id, user_id, family_id, transaction_type['task_completion'|'reward_purchase'|'manual_adjustment'], stars_change, money_change, screen_time_change, reward_id, description, created_at)`
Примечания:
- Поля типа `family_id`/`user_id` всегда фильтруем по текущему пользователю и его семье согласно RLS.
- Индекс `idx_history_task_id` не использовать (в `history` нет `task_id`).
- Таблицы `invitations` в схеме нет — реализовать только UI‑ссылку/QR без записи в БД.

## 4. Архитектура и структура проекта (`frontend-v2/`)
- `src/app/` — корневой App, провайдеры (QueryClientProvider, ThemeProvider), маршруты.
- `src/pages/` — страницы (Auth, Onboarding, Home, Tasks, Rewards, Profile, Family, Analytics, NotFound).
- `src/entities/` — модели/типы (task, user, family, reward, balance, history).
- `src/features/` — бизнес‑фичи (task-create, task-complete, reward-purchase, family-join, theme-switch, etc.).
- `src/shared/ui/` — компоненты дизайна (Button, Input, Select, Modal, Card, Badge, Toast, Skeleton…).
- `src/shared/lib/` — утилиты, форматирование, дата/числа.
- `src/shared/api/` — клиент Supabase, hooks запросов.
- `src/shared/config/` — токены дизайна, темы, конфиги Tailwind.

## 5. Темизация и стили (гибрид)
- CSS‑токены: объявить в `:root` и `.dark` (цвета, типографика, радиусы, spacing, тени). Например:
```css
:root {
  --bg: 255 255 255;
  --fg: 17 24 39;
  --primary: 99 102 241; /* indigo-500 */
  --radius: 12px;
}
.dark {
  --bg: 17 24 39;
  --fg: 243 244 246;
  --primary: 129 140 248; /* indigo-400 */
}
```
- Tailwind конфиг: цвета через `rgb(var(--primary) / <alpha-value>)` для интеграции с токенами.
- Переключение темы: класс `dark` на `html`/`body`, сохранение выбора в `localStorage`, авто‑режим по системной схеме по умолчанию.
- Компоненты должны корректно работать в обеих темах.

## 6. Основные экраны и флоу
1) Аутентификация
- Вход/регистрация Supabase Auth (email/password; OAuth — если включено).
- После входа: загрузить `users` и определить ветвление (онбординг или дом).

2) Онбординг семьи
- Если `users.family_id` пуст: 
  - Создание семьи (insert `families`) и `update users.family_id`; или
  - Ввод `family_id` для присоединения (только update своего профиля).

3) Домашний экран
- Сводка по задачам (counts by status), последние события из `history`, краткий баланс из `user_balances`.

4) Задачи
- Листинг `tasks` по `family_id` с фильтрами (status, priority, category, период).
- Действия: начать (→ in_progress), завершить (→ completed, `completed_at`).
- Создание/редактирование/назначение (для родителя), соблюдая RLS.

5) Награды
- Листинг `rewards` семьи, фильтры, доступность.
- Покупка награды: запись в `history` (`reward_purchase`) и обновление `user_balances` текущего пользователя (списание).

6) Профиль и семья
- Профиль: email, роль, баланс, активность.
- Семья: имя семьи (`families.family_name`), состав (список `users` по `family_id`).
- Изменение имени семьи — только если RLS разрешает update; иначе read‑only.

7) Приглашения (ограничение)
- Показ клиентской ссылки приглашения вида `https://app.example/invite/<family_id>` и QR.
- Без чтения/записи приглашений в БД (нет таблицы `invitations`).

8) Аналитика
- Графики по `history`: тренды выполнения задач и покупок наград.
- Фильтры: неделя/месяц/квартал.

## 7. Доступность и UX
- Управление клавиатурой, focus‑видимость, aria‑атрибуты.
- Локализация ru-RU: тексты ошибок/пустых состояний понятные и дружелюбные.
- Empty states с CTA, скелетоны для загрузок, тосты для статусов операций.

## 8. Производительность и безопасность
- Lazy‑маршруты, код‑сплиттинг, мемоизация.
- Цели: LCP < 2.5s, TTI < 2s на среднем устройстве.
- Безопасность: не выводить секреты, следовать RLS, в запросах всегда фильтрация по пользователю/семье.

## 9. Тестирование
- Unit/Component (Vitest + Testing Library) для shared ui/feature‑логики.
- Интеграционные для ключевых флоу (создание семьи, задачи, покупка награды).
- E2E (Playwright) smoke: вход → задачи → завершение задачи.
- Линтинг (ESLint) и форматирование (Prettier).

## 10. Поставка и критерии приёмки
- Исходники в `frontend-v2/`, README (запуск, env, сборка), указание на токены и темы.
- Демонстрационный билд и Lighthouse‑отчёт.
- Критерии:
  - Backend не изменён.
  - Все заявленные экраны работают с реальными данными и под RLS.
  - Корректная работа светлой/тёмной темы.
  - Соответствие доступности и перфоманс‑метрикам.

## 11. Интеграция с Supabase (пример)
```ts
// src/shared/api/supabase.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
)
```

```ts
// Пример запросов
const { data: tasks } = await supabase
  .from('tasks')
  .select('*')
  .eq('family_id', familyId)
  .order('created_at', { ascending: false })
```

## 12. Открытые вопросы
- Допускаем ли Supabase Storage для загрузки медиа? Если нет — скрыть в UI.
- Точный домен для ссылок приглашений (пока заглушка `https://app.example`).
- Нужно ли переносить старые стили/брендинг или делаем чистый минимализм?
