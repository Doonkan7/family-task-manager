-- =========================================
-- ПОЛНАЯ ОЧИСТКА И ПЕРЕСОЗДАНИЕ ВСЕХ RLS ПОЛИТИК
-- УДАЛЕНИЕ ДУБЛИКАТОВ И КОНФЛИКТОВ
-- Family Task Manager
-- =========================================

-- ШАГ 1: ПОЛНАЯ ОЧИСТКА - удалить ВСЕ существующие политики
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I',
                      policy_record.policyname,
                      policy_record.schemaname,
                      policy_record.tablename);
        RAISE NOTICE 'Dropped policy: %.%', policy_record.tablename, policy_record.policyname;
    END LOOP;
END $$;

-- ШАГ 2: Убедиться что RLS включен для всех таблиц
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- ШАГ 3: СОЗДАТЬ ЧИСТЫЙ НАБОР ПОЛИТИК

-- ПОЛИТИКИ ДЛЯ FAMILIES
CREATE POLICY "families_select_all" ON public.families
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "families_insert_all" ON public.families
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "families_update_members" ON public.families
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.families.family_id
    )
  );

-- ПОЛИТИКИ ДЛЯ USERS
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ПОЛИТИКИ ДЛЯ TASKS
CREATE POLICY "tasks_select_family" ON public.tasks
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

CREATE POLICY "tasks_update_participants" ON public.tasks
  FOR UPDATE TO authenticated
  USING (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id)
  WITH CHECK (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id);

-- ПОЛИТИКИ ДЛЯ REWARDS
CREATE POLICY "rewards_select_family" ON public.rewards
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

-- ПОЛИТИКИ ДЛЯ HISTORY
CREATE POLICY "history_select_family" ON public.history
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

-- ШАГ 4: ФИНАЛЬНАЯ ПРОВЕРКА
SELECT
  schemaname,
  tablename,
  policyname,
  cmd,
  CASE WHEN permissive THEN 'PERMISSIVE' ELSE 'RESTRICTIVE' END as policy_type
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history')
ORDER BY tablename, policyname;

-- ЗАВЕРШЕНИЕ
SELECT
  'Все RLS политики очищены и пересозданы!' as status,
  'Дубликаты удалены, конфликты разрешены' as result,
  NOW() as completed_at;
