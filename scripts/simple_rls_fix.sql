-- =========================================
-- ПРОСТОЕ ИСПРАВЛЕНИЕ RLS БЕЗ КОМПЛЕКСНЫХ ЗАПРОСОВ
-- Family Task Manager
-- =========================================

-- ПРОБЛЕМА: Бесконечная рекурсия в политиках таблицы users
-- РЕШЕНИЕ: Полностью очистить и создать простые политики

-- ШАГ 1: ВРЕМЕННО ОТКЛЮЧИТЬ RLS
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- ШАГ 2: Удалить ВСЕ существующие политики
DROP POLICY IF EXISTS "users select self" ON public.users;
DROP POLICY IF EXISTS "users select family_members" ON public.users;
DROP POLICY IF EXISTS "users insert self" ON public.users;
DROP POLICY IF EXISTS "users update self" ON public.users;
DROP POLICY IF EXISTS "users_read_own" ON public.users;
DROP POLICY IF EXISTS "users_read_all_authenticated" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;

-- ШАГ 3: ВКЛЮЧИТЬ RLS ОБРАТНО
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- ШАГ 4: СОЗДАТЬ ПРОСТЫЕ БЕЗОПАСНЫЕ ПОЛИТИКИ

-- Политика для чтения своего профиля
CREATE POLICY "users_read_own" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

-- Политика для создания своего профиля
CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- Политика для обновления своего профиля
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ШАГ 5: ПРОСТАЯ ПРОВЕРКА (без CASE)
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;

-- ЗАВЕРШЕНИЕ
-- =========================================

SELECT
  'RLS для таблицы users исправлен!' as status,
  'Приложение должно работать без ошибок рекурсии' as result,
  NOW() as fixed_at;
