-- =========================================
-- ПОЛНАЯ СИСТЕМА ОТЛАДКИ И ТЕСТИРОВАНИЯ
-- Family Task Manager - ВЕРСИЯ 3.0
-- =========================================

-- ШАГ 1: ДИАГНОСТИКА ТЕКУЩЕГО СОСТОЯНИЯ
-- =========================================

-- Проверить все таблицы и их структуру
SELECT
  schemaname,
  tablename,
  tableowner,
  tablespace,
  hasindexes,
  hasrules,
  hastriggers,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Проверить все существующие политики
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Проверить статус RLS для всех таблиц
SELECT
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  CASE WHEN rowsecurity THEN 'RLS АКТИВЕН ✅' ELSE 'RLS ОТКЛЮЧЕН ❌' END as status
FROM pg_tables
WHERE schemaname = 'public'
AND tablename NOT LIKE 'pg_%'
ORDER BY tablename;

-- ШАГ 2: ПОЛНАЯ ПЕРЕУСТАНОВКА БАЗЫ ДАННЫХ
-- =========================================

-- Удалить ВСЕ существующие политики
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I',
                      policy_record.policyname,
                      policy_record.schemaname,
                      policy_record.tablename);
        RAISE NOTICE 'Удалена политика: %.%', policy_record.tablename, policy_record.policyname;
    END LOOP;
END $$;

-- Включить RLS для всех таблиц
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- ШАГ 3: СОЗДАНИЕ ЧИСТОГО НАБОРА ПОЛИТИК
-- =========================================

-- ПОЛИТИКИ ДЛЯ FAMILIES
CREATE POLICY "families_select_all" ON public.families
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "families_insert_authenticated" ON public.families
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "families_update_family_members" ON public.families
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.families.family_id
    )
  );

-- ПОЛИТИКИ ДЛЯ USERS
CREATE POLICY "users_select_own_profile" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_select_family_members" ON public.users
  FOR SELECT TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM public.users
      WHERE id = auth.uid() AND family_id IS NOT NULL
    )
  );

CREATE POLICY "users_insert_own_profile" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "users_update_own_profile" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ПОЛИТИКИ ДЛЯ TASKS
CREATE POLICY "tasks_select_family_tasks" ON public.tasks
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.tasks.family_id
    )
  );

CREATE POLICY "tasks_insert_by_parents" ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.tasks.family_id AND u.role = 'parent'
    )
  );

CREATE POLICY "tasks_update_by_participants" ON public.tasks
  FOR UPDATE TO authenticated
  USING (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id)
  WITH CHECK (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id);

-- ПОЛИТИКИ ДЛЯ REWARDS
CREATE POLICY "rewards_select_family_rewards" ON public.rewards
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.rewards.family_id
    )
  );

CREATE POLICY "rewards_manage_by_parents" ON public.rewards
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.rewards.family_id AND u.role = 'parent'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.rewards.family_id AND u.role = 'parent'
    )
  );

-- ПОЛИТИКИ ДЛЯ HISTORY
CREATE POLICY "history_select_family_history" ON public.history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

CREATE POLICY "history_insert_by_family_members" ON public.history
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

-- ШАГ 4: ТЕСТИРОВАНИЕ НАБОРА ПОЛИТИК
-- =========================================

-- Тест 1: Проверить что все политики созданы
SELECT
  tablename,
  COUNT(*) as policies_count,
  STRING_AGG(policyname, ', ') as policy_names
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history')
GROUP BY tablename
ORDER BY tablename;

-- Тест 2: Проверить что RLS включен для всех таблиц
SELECT
  tablename,
  rowsecurity as rls_enabled,
  CASE WHEN rowsecurity THEN 'RLS АКТИВЕН ✅' ELSE 'RLS ОТКЛЮЧЕН ❌' END as status
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history')
ORDER BY tablename;

-- Тест 3: Попробовать тестовый запрос (должен работать)
-- SELECT id, email, role FROM public.users LIMIT 1;

-- ЗАВЕРШЕНИЕ НАСТРОЙКИ
-- =========================================

SELECT
  'База данных Family Task Manager полностью настроена!' as status,
  'Все RLS политики созданы, система готова к работе' as result,
  NOW() as setup_completed_at;
