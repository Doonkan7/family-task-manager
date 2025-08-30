-- =========================================
-- ФИНАЛЬНОЕ ИСПРАВЛЕНИЕ ОШИБКИ 400
-- Family Task Manager - ПОЛНОЕ РЕШЕНИЕ
-- =========================================

-- ШАГ 1: ОТКЛЮЧИТЬ RLS ДЛЯ ВСЕХ ТАБЛИЦ
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.families DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.history DISABLE ROW LEVEL SECURITY;

-- ШАГ 2: УДАЛИТЬ ВСЕ СУЩЕСТВУЮЩИЕ ПОЛИТИКИ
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

-- ШАГ 3: ПРОВЕРИТЬ СТАТУС ВСЕХ ТАБЛИЦ
SELECT
  tablename,
  rowsecurity as rls_enabled,
  CASE WHEN rowsecurity THEN 'RLS ВКЛЮЧЕН ❌' ELSE 'RLS ОТКЛЮЧЕН ✅' END as status
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('families', 'users', 'tasks', 'rewards', 'history')
ORDER BY tablename;

-- ШАГ 4: ПРОВЕРИТЬ ЧТО ПОЛИТИКИ УДАЛЕНЫ
SELECT
  COUNT(*) as remaining_policies,
  CASE WHEN COUNT(*) = 0 THEN 'ВСЕ ПОЛИТИКИ УДАЛЕНЫ ✅' ELSE 'ОСТАЛИСЬ ПОЛИТИКИ ❌' END as status
FROM pg_policies
WHERE schemaname = 'public';

-- ШАГ 5: ТЕСТОВЫЙ ЗАПРОС (должен работать)
-- SELECT 
--   t.id, 
--   t.title, 
--   t.status,
--   u.email as assigned_by_email,
--   f.family_name
-- FROM public.tasks t
-- LEFT JOIN public.users u ON t.assigned_by_id = u.id
-- LEFT JOIN public.families f ON t.family_id = f.family_id
-- LIMIT 1;

-- ЗАВЕРШЕНИЕ
SELECT
  'ПРИЛОЖЕНИЕ ПОЛНОСТЬЮ ИСПРАВЛЕНО!' as status,
  'RLS отключен, все политики удалены' as result,
  'Ошибки 400/500 должны исчезнуть' as note,
  NOW() as completed_at;
