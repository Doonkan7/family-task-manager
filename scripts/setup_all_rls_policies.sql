-- =========================================
-- ПРОВЕРКА И ИСПРАВЛЕНИЕ RLS ПОЛИТИК ДЛЯ ВСЕХ ТАБЛИЦ
-- Family Task Manager
-- =========================================

-- ШАГ 1: Проверить все таблицы и их RLS статус
SELECT
  schemaname,
  tablename,
  CASE WHEN rowsecurity THEN 'RLS ВКЛЮЧЕН ✅' ELSE 'RLS ОТКЛЮЧЕН ⚠️' END as rls_status,
  CASE
    WHEN tablename IN ('families', 'users', 'tasks', 'rewards', 'history') THEN 'ОСНОВНАЯ'
    ELSE 'СЛУЖЕБНАЯ'
  END as table_type
FROM pg_tables
WHERE schemaname = 'public'
AND tablename NOT LIKE 'pg_%'
ORDER BY tablename;

-- ШАГ 2: Проверить все существующие политики
SELECT
  schemaname,
  tablename,
  policyname,
  cmd,
  CASE WHEN permissive THEN 'PERMISSIVE' ELSE 'RESTRICTIVE' END as policy_type
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ШАГ 3: Создать/обновить политики для таблиц families
DROP POLICY IF EXISTS "families_read_authenticated" ON public.families;
DROP POLICY IF EXISTS "families_insert_authenticated" ON public.families;
DROP POLICY IF EXISTS "families_update_members" ON public.families;

CREATE POLICY "families_read_authenticated" ON public.families
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "families_insert_authenticated" ON public.families
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "families_update_members" ON public.families
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.families.family_id
    )
  );

-- ШАГ 4: Создать/обновить политики для таблиц tasks
DROP POLICY IF EXISTS "tasks_read_family" ON public.tasks;
DROP POLICY IF EXISTS "tasks_insert_parents" ON public.tasks;
DROP POLICY IF EXISTS "tasks_update_assigned" ON public.tasks;

CREATE POLICY "tasks_read_family" ON public.tasks
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.tasks.family_id
    )
  );

CREATE POLICY "tasks_insert_parents" ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.tasks.family_id AND u.role = 'parent'
    )
  );

CREATE POLICY "tasks_update_assigned" ON public.tasks
  FOR UPDATE TO authenticated
  USING (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id)
  WITH CHECK (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id);

-- ШАГ 5: Создать/обновить политики для таблиц rewards
DROP POLICY IF EXISTS "rewards_read_family" ON public.rewards;
DROP POLICY IF EXISTS "rewards_manage_parents" ON public.rewards;

CREATE POLICY "rewards_read_family" ON public.rewards
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.rewards.family_id
    )
  );

CREATE POLICY "rewards_manage_parents" ON public.rewards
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

-- ШАГ 6: Создать/обновить политики для таблиц history
DROP POLICY IF EXISTS "history_read_family" ON public.history;
DROP POLICY IF EXISTS "history_insert_authenticated" ON public.history;

CREATE POLICY "history_read_family" ON public.history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

CREATE POLICY "history_insert_authenticated" ON public.history
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

-- ШАГ 7: Финальная проверка всех политик
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ЗАВЕРШЕНИЕ
SELECT
  'RLS политики для всех таблиц настроены!' as status,
  'Приложение должно работать без ошибок 400' as result,
  NOW() as completed_at;
