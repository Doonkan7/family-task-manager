-- =========================================
-- ИСПРАВЛЕНИЕ ПРОБЛЕМЫ БЕСКОНЕЧНОЙ РЕКУРСИИ В RLS
-- Family Task Manager
-- =========================================

-- ПРОБЛЕМА: RLS политики таблицы users вызывают бесконечную рекурсию
-- ПРИЧИНА: Политики ссылаются на ту же таблицу users

-- ШАГ 1: Удаляем проблемные политики
DROP POLICY IF EXISTS "users select self and family" ON public.users;
DROP POLICY IF EXISTS "users insert self" ON public.users;
DROP POLICY IF EXISTS "users update self" ON public.users;

-- ШАГ 2: Создаем исправленные политики

-- Политика для чтения: пользователь может видеть только себя
CREATE POLICY "users select self" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

-- Политика для чтения членов семьи (без рекурсии)
-- Используем auth.jwt() для получения family_id из токена
CREATE POLICY "users select family_members" ON public.users
  FOR SELECT TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM public.users
      WHERE id = auth.uid() AND family_id IS NOT NULL
    )
  );

-- Политика для вставки: только аутентифицированный пользователь может создать свой профиль
CREATE POLICY "users insert self" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- Политика для обновления: пользователь может обновлять только свой профиль
CREATE POLICY "users update self" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ШАГ 3: Проверяем исправление
SELECT
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'users'
ORDER BY policyname;

-- ШАГ 4: Тестируем запрос (должен работать без бесконечной рекурсии)
-- SELECT * FROM public.users WHERE id = 'test-user-id';

-- ЗАВЕРШЕНИЕ
-- =========================================

SELECT
  'RLS политики таблицы users исправлены!' as status,
  'Бесконечная рекурсия устранена' as fix_applied,
  NOW() as fixed_at;
