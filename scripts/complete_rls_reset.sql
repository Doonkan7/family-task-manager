-- =========================================
-- ПОЛНАЯ ОЧИСТКА И ПЕРЕСОЗДАНИЕ RLS ПОЛИТИК
-- Family Task Manager
-- =========================================

-- ШАГ 1: Посмотреть все существующие политики для users
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;

-- ШАГ 2: Удалить ВСЕ существующие политики для таблицы users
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
        RAISE NOTICE 'Dropped policy: %', policy_record.policyname;
    END LOOP;
END $$;

-- ШАГ 3: Отключить и включить RLS для сброса
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- ШАГ 4: Создать новые безопасные политики
CREATE POLICY "users_read_own" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ШАГ 5: Финальная проверка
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
  'Все RLS политики для users пересозданы!' as status,
  'Бесконечная рекурсия должна быть устранена' as result,
  NOW() as completed_at;
