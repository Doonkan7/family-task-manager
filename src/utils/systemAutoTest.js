// =========================================
// АВТОТЕСТ ДЛЯ ПРОВЕРКИ СИСТЕМЫ
// Family Task Manager
// =========================================

import { supabase } from '../lib/supabase'
import React, { useState, useEffect } from 'react'

class SystemAutoTest {
  constructor() {
    this.results = {
      imports: false,
      supabase: false,
      database: false,
      authentication: false,
      profile: false,
      errors: []
    }
  }

  // 1. Проверка импортов
  async testImports() {
    try {
      console.log('🧪 Тест импортов...')

      // Проверяем основные импорты
      const imports = {
        React: typeof React !== 'undefined',
        supabase: !!supabase,
        hooks: typeof useState === 'function' && typeof useEffect === 'function'
      }

      this.results.imports = Object.values(imports).every(v => v)
      console.log('✅ Импорты:', this.results.imports ? 'OK' : 'Проблемы')

      return this.results.imports
    } catch (error) {
      this.results.errors.push(`Импорты: ${error.message}`)
      console.error('❌ Ошибка импортов:', error)
      return false
    }
  }

  // 2. Проверка Supabase
  async testSupabase() {
    try {
      console.log('🧪 Тест Supabase...')

      const { data, error } = await supabase.auth.getSession()

      this.results.supabase = !error
      console.log('✅ Supabase:', this.results.supabase ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`Supabase: ${error.message}`)
      }

      return this.results.supabase
    } catch (error) {
      this.results.errors.push(`Supabase: ${error.message}`)
      console.error('❌ Ошибка Supabase:', error)
      return false
    }
  }

  // 3. Проверка базы данных
  async testDatabase() {
    try {
      console.log('🧪 Тест базы данных...')

      const { data, error } = await supabase
        .from('families')
        .select('family_id')
        .limit(1)

      this.results.database = !error
      console.log('✅ База данных:', this.results.database ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`База данных: ${error.message}`)
        console.error('❌ Ошибка БД:', error)
      }

      return this.results.database
    } catch (error) {
      this.results.errors.push(`База данных: ${error.message}`)
      console.error('❌ Ошибка БД:', error)
      return false
    }
  }

  // 4. Проверка аутентификации
  async testAuthentication() {
    try {
      console.log('🧪 Тест аутентификации...')

      const { data: { user }, error } = await supabase.auth.getUser()

      this.results.authentication = !!user && !error
      console.log('✅ Аутентификация:', this.results.authentication ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`Аутентификация: ${error.message}`)
      }

      return this.results.authentication
    } catch (error) {
      this.results.errors.push(`Аутентификация: ${error.message}`)
      console.error('❌ Ошибка аутентификации:', error)
      return false
    }
  }

  // 5. Проверка профиля пользователя
  async testProfile() {
    try {
      console.log('🧪 Тест профиля...')

      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        this.results.errors.push('Профиль: Пользователь не аутентифицирован')
        return false
      }

      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      this.results.profile = !!profile && !error
      console.log('✅ Профиль:', this.results.profile ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`Профиль: ${error.message}`)
        console.error('❌ Ошибка профиля:', error)
      }

      return this.results.profile
    } catch (error) {
      this.results.errors.push(`Профиль: ${error.message}`)
      console.error('❌ Ошибка профиля:', error)
      return false
    }
  }

  // Запуск всех тестов
  async runAllTests() {
    console.log('🚀 === ЗАПУСК АВТОТЕСТОВ СИСТЕМЫ ===')

    try {
      // Запускаем тесты последовательно
      await this.testImports()
      await this.testSupabase()
      await this.testDatabase()
      await this.testAuthentication()
      await this.testProfile()

      // Итоговый отчет
      console.log('\n📊 === РЕЗУЛЬТАТЫ АВТОТЕСТОВ ===')
      console.log('Импорты:', this.results.imports ? '✅' : '❌')
      console.log('Supabase:', this.results.supabase ? '✅' : '❌')
      console.log('База данных:', this.results.database ? '✅' : '❌')
      console.log('Аутентификация:', this.results.authentication ? '✅' : '❌')
      console.log('Профиль:', this.results.profile ? '✅' : '❌')

      const allPassed = Object.values(this.results).every(v => v === true || Array.isArray(v))
      console.log('\n🎯 ОБЩИЙ РЕЗУЛЬТАТ:', allPassed ? '✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ' : '❌ ОБНАРУЖЕНЫ ПРОБЛЕМЫ')

      if (this.results.errors.length > 0) {
        console.log('\n⚠️ СПИСОК ОШИБОК:')
        this.results.errors.forEach((error, index) => {
          console.log(`${index + 1}. ${error}`)
        })
      }

      return this.results

    } catch (error) {
      console.error('❌ Критическая ошибка автотестов:', error)
      return { success: false, error: error.message }
    }
  }

  // Получить результаты
  getResults() {
    return this.results
  }
}

// Экспортируем для использования
export default SystemAutoTest

// Автоматический запуск при импорте
if (typeof window !== 'undefined') {
  const autoTest = new SystemAutoTest()
  autoTest.runAllTests()
}
