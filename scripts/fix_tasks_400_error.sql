-- =========================================
-- ИСПРАВЛЕНИЕ ОШИБКИ 400 ДЛЯ TASKS
-- Family Task Manager - КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ
-- =========================================

-- ШАГ 1: ПРОВЕРИТЬ ТЕКУЩИЕ ПОЛИТИКИ ДЛЯ TASKS
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'tasks'
ORDER BY policyname;

-- ШАГ 2: УДАЛИТЬ ВСЕ ПОЛИТИКИ ДЛЯ TASKS
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'tasks'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.tasks', policy_record.policyname);
        RAISE NOTICE 'Удалена политика tasks: %', policy_record.policyname;
    END LOOP;
END $$;

-- ШАГ 3: СОЗДАТЬ ПРОСТЫЕ ПОЛИТИКИ ДЛЯ TASKS
-- Политика для чтения задач семьи
CREATE POLICY "tasks_select_family_simple" ON public.tasks
  FOR SELECT TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM public.users
      WHERE id = auth.uid() AND family_id IS NOT NULL
    )
  );

-- Политика для создания задач родителями
CREATE POLICY "tasks_insert_parents_simple" ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'parent' AND family_id = public.tasks.family_id
    )
  );

-- Политика для обновления задач участниками
CREATE POLICY "tasks_update_participants_simple" ON public.tasks
  FOR UPDATE TO authenticated
  USING (assigned_to_id = auth.uid() OR assigned_by_id = auth.uid())
  WITH CHECK (assigned_to_id = auth.uid() OR assigned_by_id = auth.uid());

-- ШАГ 4: ПРОВЕРИТЬ РЕЗУЛЬТАТ
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'tasks'
ORDER BY policyname;

-- ШАГ 5: ТЕСТОВЫЙ ЗАПРОС
-- SELECT id, title, status FROM public.tasks LIMIT 1;

-- ЗАВЕРШЕНИЕ
SELECT
  'ПОЛИТИКИ ДЛЯ TASKS ИСПРАВЛЕНЫ!' as status,
  'Ошибка 400 должна быть устранена' as result,
  NOW() as completed_at;
