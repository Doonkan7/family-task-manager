-- =========================================
-- ИСПРАВЛЕНИЕ ПРОБЛЕМЫ С history_backup
-- =========================================

-- 1) Проверим содержимое таблицы history_backup
SELECT COUNT(*) as total_records FROM public.history_backup;

-- 2) Если таблица пустая или не нужна - удаляем её
DROP TABLE IF EXISTS public.history_backup;

-- 3) Если таблица нужна - добавляем RLS
-- ALTER TABLE public.history_backup ENABLE ROW LEVEL SECURITY;

-- Добавляем политику безопасности
-- DROP POLICY IF EXISTS "history_backup_select_family" ON public.history_backup;
-- CREATE POLICY "history_backup_select_family" ON public.history_backup
--   FOR SELECT TO authenticated
--   USING (
--     EXISTS (
--       SELECT 1 FROM public.users u
--       WHERE u.id = auth.uid() AND u.family_id = public.history_backup.family_id
--     )
--   );

-- 4) Финальная проверка всех таблиц
SELECT
  schemaname,
  tablename,
  CASE WHEN rowsecurity THEN 'RLS ВКЛЮЧЕН ✅' ELSE 'RLS ОТКЛЮЧЕН ⚠️' END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history', 'family_statistics', 'history_backup', 'user_balances')
ORDER BY tablename;
