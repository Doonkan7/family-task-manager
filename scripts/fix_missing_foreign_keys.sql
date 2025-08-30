-- =========================================
-- ДОБАВЛЕНИЕ НЕДОСТАЮЩИХ FOREIGN KEY ОГРАНИЧЕНИЙ
-- Family Task Manager - КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ
-- =========================================

-- ДОБАВЛЕНИЕ FOREIGN KEY ДЛЯ tasks.assigned_to_id → users.id
ALTER TABLE public.tasks
ADD CONSTRAINT fk_tasks_assigned_to_id
FOREIGN KEY (assigned_to_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- ДОБАВЛЕНИЕ FOREIGN KEY ДЛЯ tasks.assigned_by_id → users.id
ALTER TABLE public.tasks
ADD CONSTRAINT fk_tasks_assigned_by_id
FOREIGN KEY (assigned_by_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- ДОБАВЛЕНИЕ FOREIGN KEY ДЛЯ history.user_id → users.id (если отсутствует)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_name = 'history'
        AND constraint_name = 'fk_history_user_id'
    ) THEN
        ALTER TABLE public.history
        ADD CONSTRAINT fk_history_user_id
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- ПРОВЕРКА РЕЗУЛЬТАТА
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND tc.table_name IN ('tasks', 'users', 'families', 'rewards', 'history')
ORDER BY tc.table_name, kcu.column_name;

-- ЗАВЕРШЕНИЕ
SELECT
  'НЕДОСТАЮЩИЕ FOREIGN KEY ОГРАНИЧЕНИЯ ДОБАВЛЕНЫ!' as status,
  'JOIN запросы теперь должны работать' as result,
  NOW() as completed_at;
