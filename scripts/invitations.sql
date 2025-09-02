-- Скрипт миграции приглашений и RPC для Family Task Manager
-- Язык комментариев: русский

-- Безопасно создаём расширение для генерации случайных байтов/UUID
create extension if not exists pgcrypto;

-- 1) Генератор кода приглашения (8 символов: HEX, верхний регистр)
create or replace function generate_invite_code()
returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  candidate text;
begin
  loop
    -- генерируем 8-символьный код (HEX)
    candidate := upper(substring(encode(extensions.gen_random_bytes(4), 'hex') from 1 for 8));
    -- проверяем уникальность
    exit when not exists (
      select 1 from families f where f.invite_code = candidate
    );
  end loop;
  return candidate;
end;
$$;

-- 2) Добавляем колонку приглашения к семьям, если её нет
alter table if exists families
  add column if not exists invite_code text;

-- Делаем код уникальным и по умолчанию генерируемым
-- Сначала дефолт
alter table if exists families
  alter column invite_code set default generate_invite_code();

-- Затем уникальный индекс (если ещё не существует)
create unique index if not exists idx_families_invite_code_unique on families(invite_code);

-- Заполняем коды для уже существующих семей
update families
set invite_code = generate_invite_code()
where invite_code is null;

-- 3) Безопасная функция получения семьи по коду приглашения
-- Возвращаем только необходимые поля, чтобы не раскрывать лишние данные
create or replace function get_family_by_invite(p_invite_code text)
returns table (
  family_id text,
  family_name text,
  invite_code text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  return query
  select f.family_id, f.family_name, f.invite_code
  from families f
  where f.invite_code = upper(p_invite_code)
  limit 1;
end;
$$;

-- Ограничение и выдача прав на выполнение
revoke all on function get_family_by_invite(text) from public;
grant execute on function get_family_by_invite(text) to anon, authenticated;

-- 4) Безопасная функция присоединения к семье по коду приглашения
drop function if exists join_family_by_invite(text);
create or replace function join_family_by_invite(p_invite_code text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  fam families%rowtype;
  current_user_id uuid := auth.uid();
  current_family_id text;
begin
  if current_user_id is null then
    raise exception 'Требуется авторизация';
  end if;

  -- Находим семью по коду (сравнение с параметром в верхнем регистре)
  select * into fam
  from families
  where families.invite_code = upper(p_invite_code)
  limit 1;

  if not found then
    raise exception 'Недействительный код приглашения';
  end if;

  -- Проверяем, не состоит ли пользователь уже в семье
  select u.family_id into current_family_id
  from users u
  where u.id = current_user_id;

  if current_family_id is not null then
    raise exception 'Пользователь уже состоит в семье';
  end if;

  -- Присоединяем пользователя к семье
  update users
  set family_id = fam.family_id
  where id = current_user_id;
end;
$$;

revoke all on function join_family_by_invite(text) from public;
grant execute on function join_family_by_invite(text) to authenticated;
