// Скрипт для выполнения SQL схемы в Supabase
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Отсутствуют переменные окружения Supabase')
  console.log('Установите VITE_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function executeSchema() {
  try {
    console.log('🚀 Выполнение схемы базы данных...')

    // Читаем SQL файл
    const sqlPath = join(__dirname, 'database-schema.sql')
    const sqlContent = readFileSync(sqlPath, 'utf8')

    // Разбиваем на отдельные команды
    const commands = sqlContent
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'))

    console.log(`📋 Найдено ${commands.length} команд для выполнения`)

    // Выполняем команды по одной
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i]
      if (command.length === 0) continue

      try {
        console.log(`⚡ Выполнение команды ${i + 1}/${commands.length}...`)

        // Используем rpc для выполнения raw SQL
        const { error } = await supabase.rpc('exec_sql', {
          sql: command + ';'
        })

        if (error) {
          console.error(`❌ Ошибка в команде ${i + 1}:`, error.message)
          // Продолжаем выполнение следующих команд
        } else {
          console.log(`✅ Команда ${i + 1} выполнена успешно`)
        }
      } catch (err) {
        console.error(`❌ Ошибка выполнения команды ${i + 1}:`, err.message)
      }
    }

    console.log('🎉 Схема базы данных выполнена!')

    // Проверяем созданные таблицы
    console.log('🔍 Проверка созданных таблиц...')
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')

    if (!tablesError && tables) {
      const ourTables = tables.filter(table =>
        ['families', 'users', 'tasks', 'history', 'rewards'].includes(table.table_name)
      )
      console.log('📊 Созданные таблицы:', ourTables.map(t => t.table_name))
    }

  } catch (err) {
    console.error('💥 Критическая ошибка:', err.message)
    process.exit(1)
  }
}

// Функция для проверки подключения
async function checkConnection() {
  try {
    console.log('🔗 Проверка подключения к Supabase...')
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('❌ Ошибка подключения:', error.message)
      return false
    }

    console.log('✅ Подключение к Supabase успешно')
    return true
  } catch (err) {
    console.error('❌ Ошибка проверки подключения:', err.message)
    return false
  }
}

// Основная функция
async function main() {
  console.log('🗄️ Family Task Manager - Настройка базы данных')
  console.log('================================================')

  if (!(await checkConnection())) {
    console.log('💡 Для выполнения скрипта нужен SERVICE ROLE KEY')
    console.log('Получите его в Supabase Dashboard -> Settings -> API')
    console.log('И установите переменную SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
  }

  await executeSchema()
}

main()
