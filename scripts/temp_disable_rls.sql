-- =========================================
-- ВРЕМЕННОЕ ОТКЛЮЧЕНИЕ RLS ДЛЯ ИСПРАВЛЕНИЯ ПРОБЛЕМЫ
-- Family Task Manager
-- =========================================

-- ПРОБЛЕМА: Бесконечная рекурсия в политиках таблицы users
-- РЕШЕНИЕ: Временно отключить RLS, очистить политики, создать безопасные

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

-- Проверяем что политик больше нет
SELECT 'users' as table_name, COUNT(*) as policies_count
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users';

-- ШАГ 3: ВКЛЮЧИТЬ RLS ОБРАТНО
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- ШАГ 4: СОЗДАТЬ БЕЗОПАСНЫЕ ПОЛИТИКИ (без рекурсии)

-- Политика для чтения своего профиля
CREATE POLICY "users_read_own" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

-- ВРЕМЕННОЕ РЕШЕНИЕ: Разрешить всем аутентифицированным пользователям читать
-- (Это небезопасно, но позволит приложению работать)
CREATE POLICY "users_read_all_authenticated" ON public.users
  FOR SELECT TO authenticated
  USING (true);

-- Политика для создания своего профиля
CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- Политика для обновления своего профиля
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ШАГ 5: Финальная проверка (исправленный синтаксис)
SELECT
  schemaname,
  tablename,
  policyname,
  cmd,
  CASE
    WHEN permissive = true THEN 'PERMISSIVE'
    ELSE 'RESTRICTIVE'
  END as policy_type
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;

-- ЗАВЕРШЕНИЕ
-- =========================================

SELECT
  'RLS для таблицы users временно исправлен!' as status,
  'Приложение должно работать без ошибок рекурсии' as result,
  NOW() as fixed_at;
