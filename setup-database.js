// Скрипт для выполнения SQL схемы в Supabase
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Отсутствуют переменные окружения Supabase');
  console.log('Установите VITE_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Умный разбор SQL: учитываем строки, идентификаторы, доллар-квоты ($$ и $tag$), блочные/строчные комментарии
function splitSqlStatements(sql) {
  const stmts = [];
  let curr = '';
  let i = 0;
  let inSingle = false; // '
  let inDouble = false; // "
  let inBlockComment = false; // /* ... */
  let inLineComment = false; // -- ...\n
  let inDollar = false;
  let dollarTag = '';

  const startsWithDollarTag = (s, pos) => {
    const match = s.slice(pos).match(/^\$[A-Za-z0-9_]*\$/);
    return match ? match[0] : null;
  };

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    // Обработка блочных комментариев
    if (!inSingle && !inDouble && !inDollar && !inLineComment) {
      if (!inBlockComment && ch === '/' && next === '*') {
        inBlockComment = true;
        curr += '/*';
        i += 2;
        continue;
      }
      if (inBlockComment) {
        curr += ch;
        if (ch === '*' && next === '/') {
          curr += '/';
          i += 2;
          inBlockComment = false;
          continue;
        }
        i += 1;
        continue;
      }
    }

    // Обработка построчных комментариев
    if (!inSingle && !inDouble && !inDollar && !inBlockComment) {
      if (!inLineComment && ch === '-' && next === '-') {
        inLineComment = true;
        curr += '--';
        i += 2;
        continue;
      }
      if (inLineComment) {
        curr += ch;
        if (ch === '\n') {
          inLineComment = false;
        }
        i += 1;
        continue;
      }
    }

    // Обработка доллар-квот $tag$ ... $tag$
    if (!inSingle && !inDouble && !inBlockComment && !inLineComment) {
      if (!inDollar) {
        const tag = startsWithDollarTag(sql, i);
        if (tag) {
          inDollar = true;
          dollarTag = tag; // включая начальные и конечные $
          curr += tag;
          i += tag.length;
          continue;
        }
      } else {
        // уже внутри: ищем закрывающий тот же тег
        if (sql.startsWith(dollarTag, i)) {
          curr += dollarTag;
          i += dollarTag.length;
          inDollar = false;
          continue;
        }
      }
    }

    // Строковые литералы '...'
    if (!inDouble && !inDollar && !inBlockComment && !inLineComment) {
      if (ch === "'") {
        curr += ch;
        i += 1;
        // переключаем режим строки
        inSingle = !inSingle;
        // Внутри строки учитываем удвоенные кавычки ''
        if (inSingle) {
          while (i < sql.length) {
            const c2 = sql[i];
            curr += c2;
            i += 1;
            if (c2 === "'") {
              if (sql[i] === "'") { // экранирование ''
                curr += "'";
                i += 1;
                continue;
              }
              inSingle = false;
              break;
            }
          }
          continue;
        }
      }
    }

    // Идентификаторы в двойных кавычках
    if (!inSingle && !inDollar && !inBlockComment && !inLineComment) {
      if (ch === '"') {
        curr += ch;
        i += 1;
        // внутри идентификатора поддержим удвоенные кавычки ""
        while (i < sql.length) {
          const c2 = sql[i];
          curr += c2;
          i += 1;
          if (c2 === '"') {
            if (sql[i] === '"') { // экранирование ""
              curr += '"';
              i += 1;
              continue;
            }
            break;
          }
        }
        continue;
      }
    }

    // Разделение по ';' вне всех контекстов
    if (!inSingle && !inDouble && !inDollar && !inBlockComment && !inLineComment && ch === ';') {
      const stmt = curr.trim();
      if (stmt.length > 0) stmts.push(stmt + ';');
      curr = '';
      i += 1;
      continue;
    }

    // Обычный символ
    curr += ch;
    i += 1;
  }

  const tail = curr.trim();
  if (tail.length > 0) stmts.push(tail);

  // Фильтруем транзакционные команды, которые нельзя исполнять внутри EXECUTE
  const txnRe = /^\s*(begin|commit|rollback|start\s+transaction)\b/i;
  return stmts.filter(s => !txnRe.test(s));
}

// Проверяем наличие RPC exec_sql и подсказываем, как создать
async function ensureExecSql() {
  try {
    console.log('🔎 Проверка наличия RPC exec_sql...');
    const { error } = await supabase.rpc('exec_sql', { sql: 'select 1;' });
    if (error) {
      throw error;
    }
    console.log('✅ RPC exec_sql доступен');
  } catch (err) {
    console.log('ℹ️ RPC exec_sql не обнаружен или недоступен для текущего ключа');
    console.log('Причина:', err?.message || err);
    const execPath = join(__dirname, 'scripts', 'exec_sql.sql');
    let body = '';
    try {
      if (existsSync(execPath)) {
        body = readFileSync(execPath, 'utf8');
      }
    } catch (readErr) {
      console.log('⚠️ Не удалось прочитать scripts/exec_sql.sql:', readErr?.message || readErr);
    }
    console.log('\nСОЗДАЙТЕ ФУНКЦИЮ exec_sql В SUPABASE SQL EDITOR:');
    console.log('1) Откройте Supabase -> SQL Editor');
    console.log('2) Вставьте следующий SQL и выполните:');
    console.log('----------------------------------------');
    console.log(body || '-- см. файл scripts/exec_sql.sql в репозитории');
    console.log('----------------------------------------');
    console.log('После создания повторно запустите: node setup-database.js');
    process.exit(1);
  }
}

async function executeSchema() {
  try {
    console.log('🚀 Выполнение схемы базы данных...');

    // Порядок: сначала invitations.sql (нужен для текущей фичи), затем базовая схема
    const files = [
      join(__dirname, 'scripts', 'invitations.sql'),
      ...(process.env.DB_SKIP_BASE === '1' ? [] : [join(__dirname, 'database-schema.sql')])
    ].filter(p => existsSync(p));

    // Читаем и объединяем команды из всех файлов
    let commands = [];
    for (const path of files) {
      const sqlContent = readFileSync(path, 'utf8');
      const fileCommands = splitSqlStatements(sqlContent);
      console.log(`📄 Файл: ${path} -> команд: ${fileCommands.length}`);
      commands = commands.concat(fileCommands);
    }

    console.log(`📋 Найдено ${commands.length} команд для выполнения`);

    // Выполняем команды по одной
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i];
      if (command.length === 0) continue;

      try {
        console.log(`⚡ Выполнение команды ${i + 1}/${commands.length}...`);

        // Используем rpc для выполнения raw SQL
        const { error } = await supabase.rpc('exec_sql', {
          sql: command + ';'
        });

        if (error) {
          console.error(`❌ Ошибка в команде ${i + 1}:`, error.message);
          // Продолжаем выполнение следующих команд
        } else {
          console.log(`✅ Команда ${i + 1} выполнена успешно`);
        }
      } catch (err) {
        console.error(`❌ Ошибка выполнения команды ${i + 1}:`, err.message);
      }
    }

    console.log('🎉 Схема базы данных выполнена!');

    // Проверяем созданные таблицы
    console.log('🔍 Проверка созданных таблиц...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (!tablesError && tables) {
      const ourTables = tables.filter(table =>
        ['families', 'users', 'tasks', 'history', 'rewards'].includes(table.table_name)
      );
      console.log('📊 Созданные таблицы:', ourTables.map(t => t.table_name));
    }

  } catch (err) {
    console.error('💥 Критическая ошибка:', err.message);
    process.exit(1);
  }
}

// Функция для проверки подключения
async function checkConnection() {
  try {
    console.log('🔗 Проверка подключения к Supabase...');
    const { error } = await supabase.auth.getSession();

    if (error) {
      console.error('❌ Ошибка подключения:', error.message);
      return false;
    }

    console.log('✅ Подключение к Supabase успешно');
    return true;
  } catch (err) {
    console.error('❌ Ошибка проверки подключения:', err.message);
    return false;
  }
}

// Основная функция
async function main() {
  console.log('🗄️ Family Task Manager - Настройка базы данных');
  console.log('================================================');

  if (!(await checkConnection())) {
    console.log('💡 Для выполнения скрипта нужен SERVICE ROLE KEY');
    console.log('Получите его в Supabase Dashboard -> Settings -> API');
    console.log('И установите переменную SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  await ensureExecSql();
  await executeSchema();
}

main();
