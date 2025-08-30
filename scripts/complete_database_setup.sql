-- =========================================
-- ПОЛНАЯ НАСТРОЙКА БАЗЫ ДАННЫХ
-- Family Task Manager
-- Версия: 2.2 - Полная интеграция системы наград
-- =========================================

-- ШАГ 1: Создание основных таблиц
-- =========================================

-- Таблица семей
CREATE TABLE IF NOT EXISTS public.families (
  family_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  email VARCHAR(255),
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'child' CHECK (role IN ('parent', 'child', 'admin')),
  family_id UUID REFERENCES public.families(family_id),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Таблица задач
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'confirmed', 'rejected')),

  -- Связи
  assigned_to_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_by_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL REFERENCES public.families(family_id) ON DELETE CASCADE,

  -- Награды (JSON объект)
  reward JSONB DEFAULT '{"stars": 0, "money": 0, "screen_time": 0}',

  -- Временные метки
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  confirmed_at TIMESTAMP WITH TIME ZONE,

  -- Доказательства и комментарии
  proof_url TEXT,
  rejection_reason TEXT,

  CONSTRAINT tasks_reward_check CHECK (jsonb_typeof(reward) = 'object')
);

-- Таблица доступных наград
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_id UUID NOT NULL REFERENCES public.families(family_id) ON DELETE CASCADE,

  -- Информация о награде
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) DEFAULT 'general' CHECK (category IN ('toy', 'activity', 'privilege', 'treat', 'general')),

  -- Стоимость обмена
  cost_stars INTEGER DEFAULT 0,
  cost_money DECIMAL(10,2) DEFAULT 0,

  -- Доступность
  is_active BOOLEAN DEFAULT true,
  stock_quantity INTEGER, -- NULL = неограниченно

  -- Временные метки
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Таблица истории транзакций
CREATE TABLE IF NOT EXISTS public.history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL REFERENCES public.families(family_id) ON DELETE CASCADE,

  -- Тип транзакции
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('task_reward', 'reward_purchase', 'manual_adjustment', 'bonus')),

  -- Изменения баланса
  stars_change INTEGER DEFAULT 0,
  money_change DECIMAL(10,2) DEFAULT 0,
  screen_time_change INTEGER DEFAULT 0, -- в минутах

  -- Связи
  task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
  reward_id UUID REFERENCES public.rewards(id) ON DELETE SET NULL,

  -- Описание и метки времени
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ШАГ 2: Представления для балансов
-- =========================================

-- Представление для балансов пользователей
CREATE OR REPLACE VIEW public.user_balances AS
SELECT
  u.id as user_id,
  u.email,
  u.family_id,
  COALESCE(SUM(h.stars_change), 0) as total_stars,
  COALESCE(SUM(h.money_change), 0) as total_money,
  COALESCE(SUM(h.screen_time_change), 0) as total_screen_time
FROM public.users u
LEFT JOIN public.history h ON u.id = h.user_id
GROUP BY u.id, u.email, u.family_id;

-- ШАГ 3: Индексы для производительности
-- =========================================

CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to_id);
CREATE INDEX IF NOT EXISTS idx_tasks_family ON public.tasks(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);

CREATE INDEX IF NOT EXISTS idx_history_user ON public.history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_family ON public.history(family_id);
CREATE INDEX IF NOT EXISTS idx_history_created_at ON public.history(created_at);

CREATE INDEX IF NOT EXISTS idx_rewards_family ON public.rewards(family_id);
CREATE INDEX IF NOT EXISTS idx_rewards_active ON public.rewards(is_active);

-- ШАГ 4: Row Level Security (RLS) политики
-- =========================================

-- Включаем RLS для всех таблиц
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- Политики для таблицы families
DROP POLICY IF EXISTS "families select authenticated" ON public.families;
DROP POLICY IF EXISTS "families insert authenticated" ON public.families;
DROP POLICY IF EXISTS "families update only members" ON public.families;

CREATE POLICY "families select authenticated" ON public.families
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "families insert authenticated" ON public.families
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "families update only members" ON public.families
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND u.family_id = public.families.family_id
    )
  );

-- Политики для таблицы users
DROP POLICY IF EXISTS "users select self and family" ON public.users;
DROP POLICY IF EXISTS "users insert self" ON public.users;
DROP POLICY IF EXISTS "users update self" ON public.users;

CREATE POLICY "users select self and family" ON public.users
  FOR SELECT TO authenticated
  USING (
    id = auth.uid() OR (
      EXISTS (
        SELECT 1 FROM public.users me
        WHERE me.id = auth.uid() AND me.family_id IS NOT NULL AND me.family_id = public.users.family_id
      )
    )
  );

CREATE POLICY "users insert self" ON public.users
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

CREATE POLICY "users update self" ON public.users
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Политики для таблицы tasks
DROP POLICY IF EXISTS "tasks_select_family_members" ON public.tasks;
DROP POLICY IF EXISTS "tasks_insert_parents" ON public.tasks;
DROP POLICY IF EXISTS "tasks_update_assignee_or_creator" ON public.tasks;

CREATE POLICY "tasks_select_family_members" ON public.tasks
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

CREATE POLICY "tasks_update_assignee_or_creator" ON public.tasks
  FOR UPDATE TO authenticated
  USING (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id)
  WITH CHECK (auth.uid() = assigned_to_id OR auth.uid() = assigned_by_id);

-- Политики для таблицы rewards
DROP POLICY IF EXISTS "rewards_select_family_members" ON public.rewards;
DROP POLICY IF EXISTS "rewards_manage_parents" ON public.rewards;

CREATE POLICY "rewards_select_family_members" ON public.rewards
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

-- Политики для таблицы history
DROP POLICY IF EXISTS "history_select_family_members" ON public.history;
DROP POLICY IF EXISTS "history_insert_system" ON public.history;

CREATE POLICY "history_select_family_members" ON public.history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

CREATE POLICY "history_insert_system" ON public.history
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.family_id = public.history.family_id
    )
  );

-- ШАГ 5: Триггеры для автоматических операций
-- =========================================

-- Триггер для обновления updated_at в таблице rewards
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_rewards_updated_at ON public.rewards;
CREATE TRIGGER trigger_rewards_updated_at
  BEFORE UPDATE ON public.rewards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Триггер для автоматического начисления наград при подтверждении задачи
CREATE OR REPLACE FUNCTION public.handle_task_confirmation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Проверяем, что статус изменился на 'confirmed'
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    -- Добавляем запись в историю транзакций
    INSERT INTO public.history (
      user_id,
      family_id,
      transaction_type,
      stars_change,
      money_change,
      screen_time_change,
      task_id,
      description
    ) VALUES (
      NEW.assigned_to_id,
      NEW.family_id,
      'task_reward',
      COALESCE((NEW.reward->>'stars')::INTEGER, 0),
      COALESCE((NEW.reward->>'money')::DECIMAL, 0),
      COALESCE((NEW.reward->>'screen_time')::INTEGER, 0),
      NEW.id,
      'Награда за выполнение задачи: ' || NEW.title
    );

    -- Обновляем время подтверждения
    NEW.confirmed_at = NOW();
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_task_confirmation ON public.tasks;
CREATE TRIGGER trigger_task_confirmation
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_task_confirmation();

-- ШАГ 6: Storage bucket для фото-доказательств
-- =========================================

-- Создайте bucket вручную через Supabase Dashboard:
-- 1. Storage → Buckets → New bucket
-- 2. Name: task-proofs
-- 3. Public: ✅ enabled
-- 4. Затем примените политики ниже

-- Политики безопасности для Storage
DROP POLICY IF EXISTS "task_proofs_upload_policy" ON storage.objects;
DROP POLICY IF EXISTS "task_proofs_select_policy" ON storage.objects;
DROP POLICY IF EXISTS "task_proofs_update_policy" ON storage.objects;
DROP POLICY IF EXISTS "task_proofs_delete_policy" ON storage.objects;

CREATE POLICY "task_proofs_upload_policy" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'task-proofs'
);

CREATE POLICY "task_proofs_select_policy" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'task-proofs'
);

CREATE POLICY "task_proofs_update_policy" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'task-proofs' AND owner = auth.uid()
);

CREATE POLICY "task_proofs_delete_policy" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'task-proofs' AND owner = auth.uid()
);

-- ШАГ 7: Демонстрационные данные (опционально)
-- =========================================

-- Пример создания семьи для тестирования
-- INSERT INTO public.families (family_name) VALUES ('Тестовая семья');

-- Пример создания пользователей
-- INSERT INTO public.users (id, email, role, family_id, verified)
-- VALUES
--   ('user-parent-id', 'parent@test.com', 'parent', 'family-id', true),
--   ('user-child-id', 'child@test.com', 'child', 'family-id', true);

-- Пример создания награды
-- INSERT INTO public.rewards (family_id, title, description, category, cost_stars, cost_money, is_active)
-- VALUES (
--   'family-id',
--   'Дополнительное время за компьютером',
--   'Можно играть на компьютере на 30 минут дольше обычного',
--   'privilege',
--   10,
--   0,
--   true
-- );

-- Пример создания задачи
-- INSERT INTO public.tasks (
--   title, description, priority, assigned_to_id, assigned_by_id,
--   family_id, reward, due_date, status
-- ) VALUES (
--   'Убрать комнату',
--   'Убрать игрушки, застелить кровать, пропылесосить',
--   'medium',
--   'user-child-id',
--   'user-parent-id',
--   'family-id',
--   '{"stars": 5, "money": 100, "screen_time": 30}',
--   NOW() + INTERVAL '7 days',
--   'pending'
-- );

-- ЗАВЕРШЕНИЕ НАСТРОЙКИ
-- =========================================

SELECT
  'Настройка базы данных Family Task Manager завершена успешно!' as status,
  NOW() as completed_at;
