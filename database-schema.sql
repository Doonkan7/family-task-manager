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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 4. Таблица истории (награды, расходы)
CREATE TABLE IF NOT EXISTS history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    type TEXT NOT NULL CHECK (type IN ('reward', 'spend')),
    amount INTEGER NOT NULL,
    description TEXT,
    task_id UUID REFERENCES tasks(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Таблица наград
CREATE TABLE IF NOT EXISTS rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    cost INTEGER NOT NULL,
    category TEXT CHECK (category IN ('physical', 'digital', 'time')),
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Включение RLS для всех таблиц
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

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
-- Все аутентифицированные пользователи могут видеть награды
CREATE POLICY "Authenticated users can view rewards" ON rewards
    FOR SELECT USING (auth.role() = 'authenticated');

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггеры для автоматического обновления updated_at
CREATE TRIGGER update_families_updated_at BEFORE UPDATE ON families
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Индексы для производительности
CREATE INDEX IF NOT EXISTS idx_users_family_id ON users(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_family_id ON tasks(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON tasks(created_by);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_history_user_id ON history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_task_id ON history(task_id);
