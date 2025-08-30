-- =========================================
-- ПОЛНЫЙ АНАЛИЗ БАЗЫ ДАННЫХ FAMILY TASK MANAGER
-- ДИАГНОСТИКА ВСЕХ ПРОБЛЕМ И РЕШЕНИЙ
-- =========================================

-- ШАГ 1: СТРУКТУРА ВСЕХ ТАБЛИЦ
-- =========================================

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

-- ШАГ 2: СТРУКТУРА СТОЛБЦОВ ВСЕХ ТАБЛИЦ
-- =========================================

SELECT
  t.table_name,
  c.column_name,
  c.data_type,
  c.is_nullable,
  c.column_default,
  CASE WHEN pk.column_name IS NOT NULL THEN 'PRIMARY KEY' ELSE '' END as key_type,
  CASE WHEN fk.column_name IS NOT NULL THEN 'FOREIGN KEY' ELSE '' END as fk_type
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name
LEFT JOIN (
  SELECT ku.table_name, ku.column_name
  FROM information_schema.table_constraints tc
  JOIN information_schema.key_column_usage ku ON tc.constraint_name = ku.constraint_name
  WHERE tc.constraint_type = 'PRIMARY KEY'
) pk ON c.table_name = pk.table_name AND c.column_name = pk.column_name
LEFT JOIN (
  SELECT ku.table_name, ku.column_name
  FROM information_schema.table_constraints tc
  JOIN information_schema.key_column_usage ku ON tc.constraint_name = ku.constraint_name
  WHERE tc.constraint_type = 'FOREIGN KEY'
) fk ON c.table_name = fk.table_name AND c.column_name = fk.column_name
WHERE t.table_schema = 'public'
ORDER BY t.table_name, c.ordinal_position;

-- ШАГ 3: ВСЕ СУЩЕСТВУЮЩИЕ ПОЛИТИКИ RLS
-- =========================================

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

-- ШАГ 4: FOREIGN KEY ОГРАНИЧЕНИЯ
-- =========================================

SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  rc.constraint_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ШАГ 5: КОЛИЧЕСТВО ЗАПИСЕЙ В КАЖДОЙ ТАБЛИЦЕ
-- =========================================

SELECT
  schemaname,
  tablename,
  n_tup_ins as rows_inserted,
  n_tup_upd as rows_updated,
  n_tup_del as rows_deleted,
  n_live_tup as live_rows,
  n_dead_tup as dead_rows
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- ШАГ 6: ПРОВЕРКА ДАННЫХ В ОСНОВНЫХ ТАБЛИЦАХ
-- =========================================

-- Проверка пользователей
SELECT
  COUNT(*) as total_users,
  COUNT(CASE WHEN role = 'parent' THEN 1 END) as parent_count,
  COUNT(CASE WHEN role = 'child' THEN 1 END) as child_count,
  COUNT(CASE WHEN family_id IS NULL THEN 1 END) as users_without_family
FROM public.users;

-- Проверка семей
SELECT
  COUNT(*) as total_families
FROM public.families;

-- Проверка задач
SELECT
  COUNT(*) as total_tasks,
  COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
  COUNT(CASE WHEN assigned_to_id IS NULL THEN 1 END) as tasks_without_assignee
FROM public.tasks;

-- ШАГ 7: ПРОВЕРКА ПРАВ ДОСТУПА
-- =========================================

SELECT
  schemaname,
  tablename,
  grantee,
  privilege_type
FROM information_schema.role_table_grants
WHERE grantee = 'authenticated'
  AND table_schema = 'public'
ORDER BY tablename, privilege_type;

-- ШАГ 8: ПРОВЕРКА ТРИГГЕРОВ И ФУНКЦИЙ
-- =========================================

SELECT
  event_object_table,
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- ШАГ 9: ТЕСТОВЫЕ ЗАПРОСЫ (БЕЗОПАСНЫЕ)
-- =========================================

-- Тест 1: Простой запрос к пользователям
-- SELECT id, email, role FROM public.users LIMIT 1;

-- Тест 2: Простой запрос к задачам
-- SELECT id, title, status FROM public.tasks LIMIT 1;

-- Тест 3: Простой запрос к семьям
-- SELECT family_id, family_name FROM public.families LIMIT 1;

-- ШАГ 10: ДИАГНОСТИКА ПРОБЛЕМ
-- =========================================

-- Проверить, есть ли проблемы с NULL значениями
SELECT
  'Users with NULL family_id' as issue,
  COUNT(*) as count
FROM public.users
WHERE family_id IS NULL
UNION ALL
SELECT
  'Tasks with NULL family_id' as issue,
  COUNT(*) as count
FROM public.tasks
WHERE family_id IS NULL
UNION ALL
SELECT
  'Tasks with NULL assigned_to_id' as issue,
  COUNT(*) as count
FROM public.tasks
WHERE assigned_to_id IS NULL;

-- ЗАВЕРШЕНИЕ АНАЛИЗА
-- =========================================

SELECT
  'АНАЛИЗ БАЗЫ ДАННЫХ ЗАВЕРШЕН!' as status,
  'Все данные собраны для диагностики' as result,
  NOW() as analysis_completed_at;
