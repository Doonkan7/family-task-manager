-- =========================================
-- ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ БЕСКОНЕЧНОЙ РЕКУРСИИ
-- Family Task Manager - КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ
-- =========================================

-- ШАГ 1: ПОЛНОСТЬЮ ОТКЛЮЧИТЬ RLS ДЛЯ USERS
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- ШАГ 2: УДАЛИТЬ ВСЕ ПОЛИТИКИ ДЛЯ USERS
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'users'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.users', policy_record.policyname);
        RAISE NOTICE 'Удалена политика users: %', policy_record.policyname;
    END LOOP;
END $$;

-- ШАГ 3: ВКЛЮЧИТЬ RLS И СОЗДАТЬ ПРОСТЕЙШИЕ ПОЛИТИКИ
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Только базовая политика для чтения собственного профиля
CREATE POLICY "users_read_own_only" ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Только базовая политика для вставки собственного профиля
CREATE POLICY "users_insert_own_only" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Только базовая политика для обновления собственного профиля
CREATE POLICY "users_update_own_only" ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ШАГ 4: ПРОВЕРКА РЕЗУЛЬТАТА
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;

-- ЗАВЕРШЕНИЕ
SELECT
  'ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ЗАВЕРШЕНО!' as status,
  'Бесконечная рекурсия устранена' as result,
  'Только базовые политики для users' as note,
  NOW() as completed_at;
