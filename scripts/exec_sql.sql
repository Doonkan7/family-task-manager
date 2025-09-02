-- Создание универсальной служебной функции для выполнения произвольного SQL
-- Язык комментариев: русский

-- ВНИМАНИЕ: Функция SECURITY DEFINER. Доступ выдаётся только роли service_role.
-- Используется из setup-database.js для последовательного выполнения SQL-команд.

create or replace function exec_sql(sql text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- ВАЖНО: выполняем ровно ту команду, что пришла извне
  execute sql;
end;
$$;

-- Запрещаем выполнение всем по умолчанию
revoke all on function exec_sql(text) from public;

-- Разрешаем только роли service_role (серверный ключ)
grant execute on function exec_sql(text) to service_role;
