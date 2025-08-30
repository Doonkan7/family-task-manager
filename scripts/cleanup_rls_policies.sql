-- =========================================
-- ОЧИСТКА ДУБЛИКАТОВ И ПРОБЛЕМНЫХ RLS ПОЛИТИК
-- Family Task Manager
-- =========================================

-- ПРОБЛЕМА: Обнаружены дубликаты и проблемные политики
-- users_select_own_or_family - вероятная причина рекурсии
-- Дубликаты: users_insert_self, users_update_self

-- ШАГ 1: Удаляем дубликаты и проблемные политики
DROP POLICY IF EXISTS "users_insert_self" ON public.users;
DROP POLICY IF EXISTS "users_update_self" ON public.users;
DROP POLICY IF EXISTS "users_select_own_or_family" ON public.users;

-- ШАГ 2: Оставляем только корректные политики:
-- users select self
-- users select family_members
-- users insert self
-- users update self

-- ШАГ 3: Финальная проверка политик
SELECT
  schemaname,
  tablename,
  policyname,
  cmd,
  CASE WHEN policyname LIKE '%select%' THEN 'ЧТЕНИЕ'
       WHEN policyname LIKE '%insert%' THEN 'СОЗДАНИЕ'
       WHEN policyname LIKE '%update%' THEN 'ОБНОВЛЕНИЕ'
       WHEN policyname LIKE '%delete%' THEN 'УДАЛЕНИЕ'
       ELSE 'ДРУГОЕ' END as operation_type
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'users'
ORDER BY cmd, policyname;

-- ШАГ 4: Тестируем исправление
-- SELECT id, email, role, family_id FROM public.users LIMIT 5;

-- ЗАВЕРШЕНИЕ
-- =========================================

SELECT
  'Очистка RLS политик завершена!' as status,
  'Удалены дубликаты и проблемные политики' as cleanup_result,
  COUNT(*) as remaining_policies
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users';
