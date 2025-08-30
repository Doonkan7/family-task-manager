-- =========================================
-- ДИАГНОСТИКА И ИСПРАВЛЕНИЕ НЕКОРРЕКТНЫХ ТАБЛИЦ
-- Family Task Manager
-- =========================================

-- 1) Проверим структуру этих таблиц
SELECT 'family_statistics' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'family_statistics'
ORDER BY ordinal_position;

SELECT 'history_backup' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'history_backup'
ORDER BY ordinal_position;

SELECT 'user_balances' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'user_balances'
ORDER BY ordinal_position;

-- 2) Проверим, включен ли RLS для этих таблиц
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('family_statistics', 'history_backup', 'user_balances');

-- 3) Посмотрим содержимое этих таблиц (первые 5 строк)
SELECT 'family_statistics' as source, COUNT(*) as total_rows FROM family_statistics;
SELECT 'history_backup' as source, COUNT(*) as total_rows FROM history_backup;
SELECT 'user_balances' as source, COUNT(*) as total_rows FROM user_balances;

-- 4) Если user_balances - это таблица, а не представление, удалим её
-- (потому что у нас есть представление user_balances)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_balances' AND table_type = 'BASE TABLE'
  ) THEN
    DROP TABLE public.user_balances;
    RAISE NOTICE 'Таблица user_balances удалена - теперь используется представление';
  END IF;
END $$;

-- 5) Для таблиц history_backup и family_statistics добавим RLS если они нужны
-- ИЛИ удалим если они не нужны

-- Вариант А: Если таблицы НЕ НУЖНЫ - удаляем их
-- DROP TABLE IF EXISTS public.history_backup;
-- DROP TABLE IF EXISTS public.family_statistics;

-- Вариант Б: Если таблицы НУЖНЫ - добавляем RLS политики
-- ALTER TABLE public.history_backup ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.family_statistics ENABLE ROW LEVEL SECURITY;

-- Добавляем политики для history_backup (если таблица нужна)
-- DROP POLICY IF EXISTS "history_backup_select_family" ON public.history_backup;
-- CREATE POLICY "history_backup_select_family" ON public.history_backup
--   FOR SELECT TO authenticated
--   USING (
--     EXISTS (
--       SELECT 1 FROM public.users u
--       WHERE u.id = auth.uid() AND u.family_id = public.history_backup.family_id
--     )
--   );

-- Добавляем политики для family_statistics (если таблица нужна)
-- DROP POLICY IF EXISTS "family_statistics_select_family" ON public.family_statistics;
-- CREATE POLICY "family_statistics_select_family" ON public.family_statistics
--   FOR SELECT TO authenticated
--   USING (
--     EXISTS (
--       SELECT 1 FROM public.users u
--       WHERE u.id = auth.uid() AND u.family_id = public.family_statistics.family_id
--     )
--   );

-- 6) Финальная проверка - какие таблицы остались без RLS
SELECT
  schemaname,
  tablename,
  CASE WHEN rowsecurity THEN 'RLS ВКЛЮЧЕН' ELSE 'RLS ОТКЛЮЧЕН ⚠️' END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history', 'family_statistics', 'history_backup', 'user_balances')
ORDER BY tablename;
