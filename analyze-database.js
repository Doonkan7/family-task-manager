// Скрипт для анализа базы данных Supabase
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Отсутствуют переменные окружения Supabase')
  console.log('Установите VITE_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function analyzeDatabase() {
  try {
    console.log('🔍 Анализ базы данных Supabase...\n')

    // 1. Проверка подключения
    console.log('1️⃣ Проверка подключения...')
    const { data: session, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) {
      console.error('❌ Ошибка подключения:', sessionError.message)
      return
    }

    console.log('✅ Подключение успешно\n')

    // 2. Получение списка таблиц (проверка существования ключевых таблиц)
    console.log('2️⃣ Проверка существования ключевых таблиц...')
    const projectTables = ['families', 'users', 'tasks', 'history', 'rewards', 'user_balances']
    const existingTables = []
    const missingTables = []

    for (const tableName of projectTables) {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1)

        if (error && error.message.includes('does not exist')) {
          missingTables.push(tableName)
        } else if (!error) {
          existingTables.push(tableName)
          console.log(`   ✅ ${tableName}: найдена`)
        } else {
          console.log(`   ⚠️ ${tableName}: ошибка доступа - ${error.message}`)
        }
      } catch (err) {
        console.log(`   ❌ ${tableName}: ошибка - ${err.message}`)
      }
    }

    console.log(`\n📊 Найденные таблицы: ${existingTables.join(', ')}`)
    console.log(`❌ Отсутствующие таблицы: ${missingTables.join(', ')}`)
    console.log(`📈 Всего таблиц проекта: ${existingTables.length}/${projectTables.length}\n`)

    // 3. Анализ структуры таблиц проекта
    console.log('3️⃣ Анализ структуры таблиц проекта...')

    for (const tableName of projectTables) {
      if (existingTables.includes(tableName)) {
        console.log(`\n📋 Таблица: ${tableName}`)

        // Получение количества записей
        try {
          const { count, error: countError } = await supabase
            .from(tableName)
            .select('*', { count: 'exact', head: true })

          if (!countError) {
            console.log(`   Записей: ${count}`)
          } else {
            console.log(`   Записей: ошибка подсчета - ${countError.message}`)
          }
        } catch (err) {
          console.log(`   Записей: невозможно подсчитать (${err.message})`)
        }

        // Попытка получить структуру (простой запрос)
        try {
          const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .limit(1)

          if (!error && data && data.length > 0) {
            const columns = Object.keys(data[0])
            console.log(`   Колонки: ${columns.join(', ')}`)
          }
        } catch (err) {
          console.log(`   Структура: невозможно получить (${err.message})`)
        }
      }
    }

    // 4. Анализ политик RLS
    console.log('\n4️⃣ Анализ политик Row Level Security (RLS)...')
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('tablename, policyname, permissive, roles, cmd, qual, with_check')
      .order('tablename')

    if (!policiesError && policies) {
      const projectPolicies = policies.filter(p => projectTables.includes(p.tablename))
      console.log(`📋 Найдено политик RLS для таблиц проекта: ${projectPolicies.length}`)

      projectTables.forEach(tableName => {
        const tablePolicies = projectPolicies.filter(p => p.tablename === tableName)
        if (tablePolicies.length > 0) {
          console.log(`\n   Политики для ${tableName}:`)
          tablePolicies.forEach(policy => {
            console.log(`     - ${policy.policyname} (${policy.cmd})`)
            console.log(`       Роли: ${policy.roles.join(', ')}`)
            if (policy.qual) {
              console.log(`       Условие: ${policy.qual}`)
            }
          })
        }
      })
    }

    // 5. Проверка ключевых функций
    console.log('\n5️⃣ Проверка ключевых функций и триггеров...')
    const { data: functions, error: functionsError } = await supabase
      .from('information_schema.routines')
      .select('routine_name, routine_type')
      .eq('routine_schema', 'public')
      .in('routine_type', ['FUNCTION', 'PROCEDURE'])

    if (!functionsError && functions) {
      console.log(`🔧 Функции: ${functions.filter(f => f.routine_type === 'FUNCTION').length}`)
      console.log(`⚙️ Процедуры: ${functions.filter(f => f.routine_type === 'PROCEDURE').length}`)
    }

    // Проверка триггеров
    const { data: triggers, error: triggersError } = await supabase
      .from('information_schema.triggers')
      .select('trigger_name, event_manipulation, event_object_table')
      .eq('trigger_schema', 'public')

    if (!triggersError && triggers) {
      console.log(`🎯 Триггеры: ${triggers.length}`)
      if (triggers.length > 0) {
        console.log('   Список триггеров:')
        triggers.forEach(trigger => {
          console.log(`     - ${trigger.trigger_name} на ${trigger.event_object_table} (${trigger.event_manipulation})`)
        })
      }
    }

    // 6. Проверка соответствия ожидаемой схеме
    console.log('\n6️⃣ Проверка соответствия ожидаемой схеме...')
    const extraTables = existingTables.filter(table => !projectTables.includes(table) && !['schema_migrations'].includes(table))

    if (existingTables.length === projectTables.length) {
      console.log('✅ Все ожидаемые таблицы присутствуют')
    } else {
      console.log('⚠️ Отсутствующие таблицы:', missingTables.join(', '))
    }

    if (extraTables.length > 0) {
      console.log('ℹ️ Дополнительные таблицы:', extraTables.join(', '))
    }

    console.log('\n🎉 Анализ базы данных завершен!')

  } catch (err) {
    console.error('💥 Критическая ошибка анализа:', err.message)
    process.exit(1)
  }
}

// Запуск анализа
analyzeDatabase()
