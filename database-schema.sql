-- Family Task Manager Database Schema
-- Создание таблиц и настройка RLS политик

-- 1. Таблица семей
CREATE TABLE IF NOT EXISTS families (
    family_id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    family_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT auth.uid(),
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('parent', 'child', 'admin')) DEFAULT 'parent',
    family_id TEXT REFERENCES families(family_id),
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Таблица задач
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    family_id TEXT NOT NULL REFERENCES families(family_id),
    created_by UUID NOT NULL REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed')) DEFAULT 'pending',
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
    reward_coins INTEGER DEFAULT 5,
    project_category TEXT,
    category TEXT DEFAULT 'general',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 4. Таблица истории (обновленная для системы наград)
CREATE TABLE IF NOT EXISTS history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    family_id TEXT NOT NULL REFERENCES families(family_id),
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('task_completion', 'reward_purchase', 'manual_adjustment')),
    stars_change INTEGER DEFAULT 0,
    money_change INTEGER DEFAULT 0,
    screen_time_change INTEGER DEFAULT 0,
    reward_id UUID REFERENCES rewards(id),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Таблица наград (обновленная)
CREATE TABLE IF NOT EXISTS rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id TEXT NOT NULL REFERENCES families(family_id),
    title TEXT NOT NULL,
    description TEXT,
    cost_stars INTEGER DEFAULT 0,
    cost_money INTEGER DEFAULT 0,
    category TEXT CHECK (category IN ('toy', 'activity', 'privilege', 'treat', 'general')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Таблица балансов пользователей
CREATE TABLE IF NOT EXISTS user_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    total_stars INTEGER DEFAULT 0,
    total_money INTEGER DEFAULT 0,
    total_screen_time INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Включение RLS для всех таблиц
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_balances ENABLE ROW LEVEL SECURITY;

-- Политики для таблицы families
-- Пользователи могут видеть только свою семью
CREATE POLICY "Users can view their own family" ON families
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can insert families" ON families
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Family members can update their family" ON families
    FOR UPDATE USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

-- Политики для таблицы users
-- Пользователи могут видеть только членов своей семьи
CREATE POLICY "Users can view family members" ON users
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Users can insert their profile" ON users
    FOR INSERT WITH CHECK (true);

-- Политики для таблицы tasks
-- Пользователи могут видеть задачи только своей семьи
CREATE POLICY "Family members can view tasks" ON tasks
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Family members can insert tasks" ON tasks
    FOR INSERT WITH CHECK (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Family members can update tasks" ON tasks
    FOR UPDATE USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

-- Политики для таблицы history
-- Пользователи могут видеть только свою историю
CREATE POLICY "Users can view their own history" ON history
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their history" ON history
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Политики для таблицы rewards
-- Члены семьи могут видеть награды своей семьи
CREATE POLICY "Family members can view rewards" ON rewards
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Family members can insert rewards" ON rewards
    FOR INSERT WITH CHECK (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Family members can update rewards" ON rewards
    FOR UPDATE USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

-- Политики для таблицы user_balances
-- Пользователи могут видеть и обновлять только свой баланс
CREATE POLICY "Users can view their own balance" ON user_balances
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own balance" ON user_balances
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can insert their balance" ON user_balances
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Политики для таблицы history
-- Пользователи могут видеть историю своей семьи
CREATE POLICY "Family members can view history" ON history
    FOR SELECT USING (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Family members can insert history" ON history
    FOR INSERT WITH CHECK (
        family_id IN (
            SELECT family_id FROM users WHERE id = auth.uid()
        )
    );

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_balances_updated_at BEFORE UPDATE ON user_balances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Индексы для производительности
CREATE INDEX IF NOT EXISTS idx_users_family_id ON users(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_family_id ON tasks(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON tasks(created_by);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_history_user_id ON history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_task_id ON history(task_id);
CREATE INDEX IF NOT EXISTS idx_user_balances_user_id ON user_balances(user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_family_id ON rewards(family_id);
CREATE INDEX IF NOT EXISTS idx_history_family_id ON history(family_id);
